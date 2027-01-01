import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { capturarErroDaTela, instalarCapturador, limparMensagem, normalizarRota, __reiniciarParaTeste, type Enviador, type Relato } from './capturador'

describe('capturador de erro da tela', () => {
  beforeEach(() => { vi.useFakeTimers(); __reiniciarParaTeste() })
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

  it('normaliza rotas sem chave de pessoa nem de pedido', () => {
    expect(normalizarRota('/')).toBe('/')
    expect(normalizarRota('/entrar?x=1')).toBe('/entrar')
    expect(normalizarRota('/painel/13')).toBe('/painel/13')
    expect(normalizarRota('/painel/13/extra')).toBe('/painel')
    expect(normalizarRota('/pessoa/abc-123')).toBe('/pessoa')
    expect(normalizarRota('/pedido/PED-9')).toBe('/pedido')
    expect(normalizarRota('/previsoes/confianca')).toBe('/previsoes/confianca')
    expect(normalizarRota('/previsoes/confianca/x')).toBe('/outra')
    expect(normalizarRota('/administracao/usuarios')).toBe('/administracao')
    expect(normalizarRota('/dev/motor')).toBe('/outra')
    expect(normalizarRota('/qualquer')).toBe('/outra')
    expect(normalizarRota('/guia#topo')).toBe('/guia')
  })

  it('limpa a mensagem tirando dado pessoal e segredo', () => {
    expect(limparMensagem('TypeError: falha\nsegunda linha')).toBe('TypeError: falha')
    expect(limparMensagem('erro de a@b.com no cpf 123.456.789-01')).toBe('erro de [omitido] no [omitido] [omitido]')
    expect(limparMensagem('Authorization: Bearer abc123 expirou')).toBe('[omitido] expirou')
    expect(limparMensagem('token=xyz123 falhou')).toBe('[omitido] falhou')
    expect(limparMensagem('  ')).toBe('erro sem detalhe')
    expect(limparMensagem('<script>x')).toBe('scriptx')
    expect(limparMensagem('x'.repeat(300))).toHaveLength(200)
  })

  it('mensagem vazia vira erro sem detalhe e é enviada', async () => {
    const enviar = vi.fn<Enviador>(async () => {})
    capturarErroDaTela({ tipo: 'erro_js', mensagem: '' }, { enviar, janelaMs: 0 })
    vi.advanceTimersByTime(1)
    await vi.runAllTimersAsync()
    expect(enviar).toHaveBeenCalledTimes(1)
    expect(enviar.mock.calls[0]?.[0]).toMatchObject({ mensagem: 'erro sem detalhe', tipo: 'erro_js', contagem: 1 })
  })

  it('L10 - agrupa o mesmo erro repetido em um envio com contagem', async () => {
    const enviar = vi.fn<Enviador>(async () => {})
    for (let i = 0; i < 3; i++) capturarErroDaTela({ tipo: 'erro_js', mensagem: 'TypeError: x', rota: '/painel/13' }, { enviar, janelaMs: 1000, agora: () => 1000 })
    vi.advanceTimersByTime(1000)
    await vi.runAllTimersAsync()
    expect(enviar).toHaveBeenCalledTimes(1)
    expect(enviar.mock.calls[0]?.[0]).toMatchObject({ rota: '/painel/13', tipo: 'erro_js', mensagem: 'TypeError: x', contagem: 3 })
  })

  it('limita a contagem do mesmo erro', async () => {
    const enviar = vi.fn<Enviador>(async () => {})
    for (let i = 0; i < 1005; i++) capturarErroDaTela({ tipo: 'erro_js', mensagem: 'erro', rota: '/' }, { enviar, janelaMs: 1000 })
    vi.advanceTimersByTime(1000)
    await vi.runAllTimersAsync()
    expect(enviar).toHaveBeenCalledTimes(1)
    expect(enviar.mock.calls[0]?.[0]?.contagem).toBe(1000)
  })

  it('separa erros diferentes em envios distintos', async () => {
    const enviar = vi.fn<Enviador>(async () => {})
    capturarErroDaTela({ tipo: 'erro_js', mensagem: 'um', rota: '/' }, { enviar, janelaMs: 1000 })
    capturarErroDaTela({ tipo: 'promessa_rejeitada', mensagem: 'dois', rota: '/' }, { enviar, janelaMs: 1000 })
    capturarErroDaTela({ tipo: 'erro_js', mensagem: 'um', rota: '/painel/7' }, { enviar, janelaMs: 1000 })
    vi.advanceTimersByTime(1000)
    await vi.runAllTimersAsync()
    expect(enviar).toHaveBeenCalledTimes(3)
  })

  it('envio que falha não derruba a tela e para após o limite de falhas seguidas', async () => {
    const erro = vi.spyOn(console, 'error').mockImplementation(() => {})
    const enviar = vi.fn<Enviador>(async () => { throw new Error('rede') })
    for (let i = 0; i < 6; i++) {
      capturarErroDaTela({ tipo: 'erro_js', mensagem: `erro ${i}`, rota: '/' }, { enviar, janelaMs: 1000, maxFalhasSeguidas: 2 })
      vi.advanceTimersByTime(1000)
      await vi.runAllTimersAsync()
    }
    expect(enviar).toHaveBeenCalledTimes(2)
    expect(erro).toHaveBeenCalledTimes(2)
    expect(erro.mock.calls[0]?.[0]).toBe('erro da tela não gravado: envio falhou')
  })

  it('instala o ouvinte de erro e promessa rejeitada uma única vez', async () => {
    const enviar = vi.fn<Enviador>(async () => {})
    instalarCapturador({ enviar, janelaMs: 1000, rotaAtual: () => '/painel/13' })
    instalarCapturador({ enviar, janelaMs: 1000, rotaAtual: () => '/painel/13' })
    window.dispatchEvent(new ErrorEvent('error', { error: new TypeError('falha') }))
    const p = Promise.reject(new Error('rejeitada')).catch(() => {})
    window.dispatchEvent(new PromiseRejectionEvent('unhandledrejection', { promise: p, reason: new RangeError('fora') }))
    vi.advanceTimersByTime(1000)
    await vi.runAllTimersAsync()
    const tipos: Relato[] = enviar.mock.calls.map((c) => c[0])
    expect(tipos.filter((r) => r.tipo === 'erro_js')).toHaveLength(1)
    expect(tipos.filter((r) => r.tipo === 'promessa_rejeitada')).toHaveLength(1)
    expect(tipos.find((r) => r.tipo === 'erro_js')?.mensagem).toBe('TypeError: falha')
    expect(tipos.find((r) => r.tipo === 'promessa_rejeitada')?.mensagem).toBe('RangeError: fora')
  })
})

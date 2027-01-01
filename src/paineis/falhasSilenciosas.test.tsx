// Silêncio não é saúde: leitura que falha, dado velho e motor de alertas parado aparecem na tela.
import { readFileSync } from 'node:fs'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import { LIMITE_DO_DADO_EM_MINUTOS } from '../design/frescor'
import { numeroNaTela } from './dadosReais'
import { validarFicha, type Ficha } from './fichas'
import { MoldeDePainel } from './MoldeDePainel'

const { rpc, from } = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }))
vi.mock('../dados/cliente', () => ({ supabase: { rpc, from } }))

/** 10:00 em São Paulo. */
const AGORA = new Date('2027-01-15T13:00:00Z')
const haMinutos = (minutos: number) => new Date(AGORA.getTime() - minutos * 60_000).toISOString()

function fichaDe(n: number): Ficha {
  const caminho = new URL(`../../docs/paineis/fichas/${String(n).padStart(2, '0')}.json`, `file://${process.cwd()}/src/paineis/`)
  return validarFicha(JSON.parse(readFileSync(caminho, 'utf8')))
}

interface Banco {
  falhando: boolean
  geradoEm: string
  avaliadoEm: string
  recalculadoEm: string | null
  fontesLigadas: number
  /** Colunas a mais em `api.entrada` (banco com o estado da fonte). */
  doNumero: Record<string, unknown>
  /** Linhas de `api.saude_fontes`. */
  fontes: Record<string, unknown>[]
  /** Linhas de `api.enderecos_das_fontes`. */
  enderecos?: Record<string, unknown>[]
}
let banco: Banco

function responder(funcao: string, argumentos?: { p_painel?: number }) {
  if (banco.falhando) return Promise.resolve({ data: null, error: { code: '500' } })
  const painel = argumentos?.p_painel ?? 1
  const codigo = `P${String(painel).padStart(2, '0')}.E.01`
  const dados: Record<string, unknown[]> = {
    enderecos_das_fontes: banco.enderecos ?? [],
    entrada: [
      {
        codigo, nome: 'Número fictício', familia: null, na_entrada: true, unidade: 'pedidos', sentido: 'menor_melhor', valor: 12, n_amostra: null,
        periodo_tipo: 'mes', comparacao: null, meta: null, estado: 'com_dado', fonte: 'simulador', gerado_em: banco.geradoEm, referencia_abrir: null, ...banco.doNumero,
      },
    ],
    semaforo: [
      { painel: 7, empresa: 'todas', cor: 'verde', motivo: '', numero_chave: 'x', valor: 1, meta: 1, desde: AGORA.toISOString(), fonte: 'simulador', atualizado_em: AGORA.toISOString() },
    ],
    situacao_do_motor: [{ avaliado_em: banco.avaliadoEm, recalculado_em: banco.recalculadoEm, fontes_ligadas: banco.fontesLigadas, regras_liberadas: 1, regras_em_silencio: 0 }],
  }
  return Promise.resolve({ data: dados[funcao] ?? [], error: null })
}

const acessoCom = (paineis: number[]): Acesso => ({
  etapa: 'autenticado',
  usuario: { id: 'u', email: 'u@exemplo.invalid' },
  sessaoExpirada: false,
  erro: null,
  sair: async () => {},
  conferirDeNovo: async () => {},
  permissoes: { situacao: 'pronto', permissoes: { perfil: 'leitor', paineis, dadosSensiveis: [], podeAdministrar: false, ativo: true } },
})

async function abrir(n: number, paineis: number[] = [1, 7, 13]) {
  const tela = render(
    <ContextoDeAcesso.Provider value={acessoCom(paineis)}>
      <MemoryRouter>
        <MoldeDePainel ficha={fichaDe(n)} />
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
  await act(() => vi.advanceTimersByTimeAsync(0))
  return tela
}
const passar = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

const cartao = (container: HTMLElement) => container.querySelector<HTMLElement>('article[data-cartao-numero]')!
const bloco = (nome: string) => screen.getByRole('region', { name: nome })
const atencao = () => bloco('Precisa da sua atenção')

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(AGORA)
  banco = { falhando: false, geradoEm: haMinutos(1), avaliadoEm: haMinutos(1), recalculadoEm: haMinutos(1), fontesLigadas: 1, fontes: [], doNumero: {} }
  rpc.mockImplementation(responder)
  from.mockImplementation(() => ({
    select: () => ({
      order: () => Promise.resolve(banco.falhando ? { data: null, error: { code: '500' } } : { data: banco.fontes, error: null }),
    }),
  }))
})

afterEach(() => {
  cleanup()
  rpc.mockReset()
  from.mockReset()
  vi.useRealTimers()
})

describe('leitura que falha', () => {
  it('releitura que falha marca o número, a atenção e o semáforo com a hora da última leitura boa', async () => {
    const { container } = await abrir(1)
    expect(cartao(container).textContent).not.toContain('não atualizado')
    banco.falhando = true
    await passar(60_000)
    expect(cartao(container).querySelector('[data-valor]')?.textContent).toBe('12')
    expect(cartao(container).textContent).toContain('não atualizado · última leitura 10:00')
    expect(atencao().textContent).toContain('não atualizado · última leitura 10:00')
    expect(within(atencao()).queryByText(/nada pede/)).toBeNull()
    expect(bloco('Como está cada área').textContent).toContain('não atualizado · última leitura 10:00')
  })

  it('primeira leitura que falha é erro, nunca "aguardando implantação"', async () => {
    banco.falhando = true
    const { container } = await abrir(1)
    for (const regiao of [cartao(container), atencao(), bloco('Como está cada área')]) {
      expect(regiao.textContent).toContain('não foi possível carregar')
      expect(regiao.textContent).not.toContain('aguardando implantação')
    }
  })

  it('alertas do painel: falha na primeira leitura não vira "nenhum está ativo"', async () => {
    banco.falhando = true
    const { container } = await abrir(7)
    const alertas = container.querySelector('[data-alertas-do-painel]')!
    expect(alertas.textContent).toContain('não foi possível carregar')
    expect(alertas.textContent).not.toContain('nenhum está ativo')
  })
})

describe('dado desatualizado', () => {
  it('número do período aberto com mais de 15 minutos ganha a marca; dentro do limite, não', async () => {
    banco.geradoEm = haMinutos(14)
    const { container } = await abrir(7)
    expect(cartao(container).textContent).not.toContain('desatualizado')
    await passar(120_000)
    expect(cartao(container).textContent).toContain('desatualizado')
  })
})

describe('limite do dado', () => {
  const numero = { codigo: 'P07.E.01', nome: 'x', familia: null, naEntrada: true, unidade: null, sentido: null, valor: 1, nAmostra: null, comparacao: null, meta: null, estado: 'com_dado' as const, fonte: 'simulador', geradoEm: AGORA.toISOString(), referenciaAbrir: null }

  it('período encerrado não envelhece; a foto de "agora" envelhece mesmo com o mês anterior escolhido', () => {
    const encerrado = { periodoEncerrado: true }
    expect(numeroNaTela({ ...numero, periodoTipo: 'mes' }, encerrado).origem?.limiteEmMinutos).toBeUndefined()
    expect(numeroNaTela({ ...numero, periodoTipo: 'agora' }, encerrado).origem?.limiteEmMinutos).toBe(15)
  })

  it('é o mesmo prazo com que o banco dá uma fonte como muda', () => {
    const sql = readFileSync('supabase/migrations/20261223201100_ingestao_saude.sql', 'utf8')
    expect(sql).toContain(`('ingestao.fonte_muda_apos_min', '${LIMITE_DO_DADO_EM_MINUTOS}'::jsonb`)
  })
})

describe('motor de alertas parado', () => {
  it('avaliação antiga não vira "nada pede a sua atenção"', async () => {
    banco.avaliadoEm = haMinutos(30)
    await abrir(1)
    expect(atencao().textContent).toContain('alertas sem avaliação desde 15/01/2027 09:30')
    expect(within(atencao()).queryByText(/nada pede/)).toBeNull()
  })

  it('o painel da área também avisa', async () => {
    banco.avaliadoEm = haMinutos(30)
    const { container } = await abrir(7)
    const alertas = container.querySelector('[data-alertas-do-painel]')!
    expect(alertas.textContent).toContain('alertas sem avaliação desde 15/01/2027 09:30')
    expect(alertas.textContent).not.toContain('nenhum está ativo')
  })

  it('avaliação de 1 minuto atrás segue dizendo que nada pede atenção', async () => {
    await abrir(1)
    expect(atencao().textContent).toContain('nada pede a sua atenção agora')
  })
})

describe('recálculo das medidas parado', () => {
  const areas = () => bloco('Como está cada área')

  it('recálculo antigo é avisado no semáforo', async () => {
    banco.recalculadoEm = haMinutos(30)
    await abrir(1)
    expect(areas().textContent).toContain('medidas sem recálculo desde 15/01/2027 09:30')
  })

  it('cor na tela sem nenhum recálculo registrado também é avisada', async () => {
    banco.recalculadoEm = null
    await abrir(1)
    expect(areas().textContent).toContain('medidas sem recálculo registrado')
  })

  it('recálculo de 1 minuto atrás não avisa nada', async () => {
    await abrir(1)
    expect(areas().textContent).not.toContain('sem recálculo')
  })
})

describe('saúde das fontes', () => {
  const fontes = () => bloco('Saúde das fontes')
  const linha = (nome: string) => within(fontes()).getByTitle(nome).closest('li')!
  const fonte = (codigo: string, estado: string, mais: Record<string, unknown> = {}) => ({
    fonte: codigo, nome: codigo, estado, atualizado_em: haMinutos(2), ultimo_dado_em: haMinutos(3), rotina_parada: false, ...mais,
  })
  // Ficha 8: Loggi, Lalamove, Estoki, Champions, Finance, Fast, ...

  it('com fonte ligada, nunca diz "nenhuma fonte ligada"; cada linha mostra o estado do banco', async () => {
    banco.fontes = [
      fonte('loggi', 'viva_com_movimento'),
      fonte('lalamove', 'aguardando_implantacao'),
      fonte('estoki', 'muda'),
      fonte('champions', 'com_erro'),
      fonte('finance', 'viva_com_movimento'),
      fonte('fast', 'aguardando_implantacao'),
    ]
    await abrir(8)
    expect(fontes().textContent).not.toContain('nenhuma fonte ligada')
    expect(linha('Loggi').textContent).toContain('há 3 min')
    expect(linha('Lalamove').textContent).toContain('não ligada')
    expect(linha('Estoki').textContent).toContain('sem sinal')
    expect(linha('Champions').textContent).toContain('com erro')
    expect(linha('Fast').textContent).toContain('não ligada')
    expect(from).toHaveBeenCalledWith('saude_fontes')
  })

  it('L13 - "Abrir a fila" só na linha do sistema que mandou o endereço (Q68); o painel não reprocessa nada', async () => {
    banco.fontes = [fonte('loggi', 'com_erro'), fonte('finance', 'viva_com_movimento')]
    banco.enderecos = [{ fonte: 'loggi', url_fila: 'https://loggi.exemplo.invalid/fila', url_tarefas: null }]
    await abrir(8)
    expect(linha('Loggi').querySelector('a')?.getAttribute('href')).toBe('https://loggi.exemplo.invalid/fila')
    expect(linha('Finance').querySelector('a')).toBeNull()
    expect(fontes().textContent).not.toMatch(/reenviar|reprocessar/i)
  })

  it('nenhuma ligada só quando o banco diz', async () => {
    banco.fontes = [fonte('loggi', 'aguardando_implantacao'), fonte('finance', 'aguardando_implantacao')]
    await abrir(8)
    expect(fontes().textContent).toContain('nenhuma fonte ligada')
  })

  it('leitura que falha não afirma que nada está ligado', async () => {
    banco.falhando = true
    await abrir(8)
    expect(fontes().textContent).not.toContain('nenhuma fonte ligada')
    expect(fontes().textContent).toContain('não foi possível carregar')
  })

  it('conferência da saúde parada ou coleta parada não fica verde', async () => {
    banco.fontes = [fonte('loggi', 'viva_com_movimento', { atualizado_em: haMinutos(60) }), fonte('finance', 'viva_com_movimento', { rotina_parada: true })]
    await abrir(8)
    expect(linha('Loggi').textContent).toContain('sem conferência')
    expect(linha('Finance').textContent).toContain('coleta parada')
    for (const nome of ['Loggi', 'Finance']) expect(linha(nome).querySelector('[data-semaforo="verde"]')).toBeNull()
  })

  it('sem o painel Sistemas, nada é consultado e só se afirma o que o motor informa', async () => {
    await abrir(8, [8])
    expect(from).not.toHaveBeenCalled()
    expect(fontes().textContent).not.toContain('nenhuma fonte ligada')
    expect(fontes().textContent).toContain('só para quem vê o painel Sistemas')
    cleanup()
    banco.fontesLigadas = 0
    await abrir(8, [8])
    expect(fontes().textContent).toContain('nenhuma fonte ligada')
  })
})

describe('estado da fonte e validade do número', () => {
  const marcado = async (doNumero: Record<string, unknown>) => {
    banco.doNumero = doNumero
    const { container } = await abrir(7)
    expect(cartao(container).querySelector('[data-valor]')?.textContent).toBe('12')
    return cartao(container).textContent?.includes('desatualizado')
  }

  it.each(['muda', 'com_erro'])('fonte %s marca o número, mesmo recém-gerado', async (estado) => {
    expect(await marcado({ fonte_estado: estado, valido_ate: null })).toBe(true)
  })

  it('validade vencida marca o número', async () => {
    expect(await marcado({ fonte_estado: 'viva_com_movimento', valido_ate: haMinutos(1) })).toBe(true)
  })

  it('fonte viva e validade em dia não marcam', async () => {
    expect(await marcado({ fonte_estado: 'viva_sem_movimento', valido_ate: haMinutos(-10) })).toBe(false)
  })

  it('banco sem as colunas segue como antes', async () => {
    expect(await marcado({})).toBe(false)
  })
})

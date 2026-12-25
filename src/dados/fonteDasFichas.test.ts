import { describe, expect, it, vi } from 'vitest'
import { FalhaAoLerFicha, obterFicha, origemDasFichas, type ClienteDasFichas } from './fonteDasFichas'

const ficha = (n: number) => ({
  n,
  nome: 'Gravação',
  pergunta: 'Pergunta?',
  quem_ve: 'O dono',
  fontes: ['Fast'],
  estado: 'aguardando implantação',
  estado_nota: 'Sem leitura.',
  entrada: [{ nome: 'Número', o_que_e: 'Definição' }],
  familias: [{ pergunta: 'Família?', indicadores: ['Nome — definição'] }],
  alertas: [{ nome: 'Alerta', regra: 'Regra', quando: 'na hora' }],
})

/** Cliente de teste: registra a chamada e devolve a resposta combinada, como o supabase-js faria. */
function clienteQueResponde(resposta: { data: unknown; error: { code?: string; message: string } | null }) {
  const chamadas: unknown[] = []
  const cliente: ClienteDasFichas = {
    rpc: async (funcao, argumentos) => {
      chamadas.push({ funcao, argumentos })
      return resposta
    },
  }
  return { cliente, chamadas }
}

describe('origem das fichas', () => {
  it('é local no desenvolvimento e o banco fora dele', () => {
    expect(origemDasFichas(true)).toBe('local')
    expect(origemDasFichas(false)).toBe('banco')
  })

  it('desligada: devolve "aguardando implantação" sem ler ficha nem chamar o banco', async () => {
    const { cliente, chamadas } = clienteQueResponde({ data: ficha(7), error: null })
    expect(await obterFicha(7, 'desligada', cliente)).toEqual({ estado: 'aguardando implantação' })
    expect(chamadas).toEqual([])
  })

  it('local: lê a ficha de docs/ e recusa painel que não existe', async () => {
    const obtida = await obterFicha(7, 'local')
    expect(obtida).toMatchObject({ estado: 'pronta', ficha: { n: 7, nome: 'Gravação' } })
    await expect(obterFicha(99, 'local')).rejects.toThrow('ficha do painel 99 não encontrada')
  })

  it('banco: chama api.painel com o argumento p_painel e confere o que voltou', async () => {
    const { cliente, chamadas } = clienteQueResponde({ data: ficha(7), error: null })
    expect(await obterFicha(7, 'banco', cliente)).toMatchObject({ estado: 'pronta', ficha: { n: 7 } })
    expect(chamadas).toEqual([{ funcao: 'painel', argumentos: { p_painel: 7 } }])
  })

  it('banco: recusa do banco (42501) vira falha "sem-permissao"', async () => {
    const recusa = clienteQueResponde({ data: null, error: { code: '42501', message: 'sem acesso a este painel' } })
    const falha = await obterFicha(7, 'banco', recusa.cliente).catch((f: unknown) => f)
    expect(falha).toBeInstanceOf(FalhaAoLerFicha)
    expect((falha as FalhaAoLerFicha).motivo).toBe('sem-permissao')
  })

  it('banco: outro erro, banco que não responde e ambiente sem configuração viram falha "indisponivel", sem o texto do banco', async () => {
    const noConsole = vi.spyOn(console, 'error').mockImplementation(() => {})
    const comErro = clienteQueResponde({ data: null, error: { code: 'P0002', message: 'texto interno do banco' } })
    const falha = await obterFicha(7, 'banco', comErro.cliente).catch((f: unknown) => f)
    expect(falha).toBeInstanceOf(FalhaAoLerFicha)
    expect((falha as FalhaAoLerFicha).motivo).toBe('indisponivel')
    expect((falha as FalhaAoLerFicha).message).not.toContain('P0002')
    expect((falha as FalhaAoLerFicha).message).not.toContain('texto interno')
    expect(noConsole).toHaveBeenCalledWith('leitura da ficha do painel 7 falhou (P0002)')
    noConsole.mockRestore()

    const semRede: ClienteDasFichas = { rpc: () => Promise.reject(new TypeError('Failed to fetch')) }
    await expect(obterFicha(7, 'banco', semRede)).rejects.toMatchObject({ motivo: 'indisponivel' })
    await expect(obterFicha(7, 'banco', null)).rejects.toMatchObject({ motivo: 'indisponivel' })
  })

  it('banco: resposta fora do formato e número trocado viram erro', async () => {
    const vazio = clienteQueResponde({ data: null, error: null })
    await expect(obterFicha(7, 'banco', vazio.cliente)).rejects.toThrow('objeto')
    const trocado = clienteQueResponde({ data: ficha(8), error: null })
    await expect(obterFicha(7, 'banco', trocado.cliente)).rejects.toThrow('número 8, esperado 7')
  })
})

import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { obterFicha, origemDasFichas } from './fonteDasFichas'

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
function clienteQueResponde(resposta: { data: unknown; error: { message: string } | null }) {
  const chamadas: unknown[] = []
  const cliente = {
    schema: (esquema: string) => ({
      rpc: async (funcao: string, argumentos: unknown) => {
        chamadas.push({ esquema, funcao, argumentos })
        return resposta
      },
    }),
  } as unknown as SupabaseClient
  return { cliente, chamadas }
}

describe('origem das fichas', () => {
  it('é local no desenvolvimento e desligada fora dele, até a porta do banco ser publicada', () => {
    expect(origemDasFichas(true)).toBe('local')
    expect(origemDasFichas(false)).toBe('desligada')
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

  it('banco: chama api.painel(n) e confere o que voltou', async () => {
    const { cliente, chamadas } = clienteQueResponde({ data: ficha(7), error: null })
    expect(await obterFicha(7, 'banco', cliente)).toMatchObject({ estado: 'pronta', ficha: { n: 7 } })
    expect(chamadas).toEqual([{ esquema: 'api', funcao: 'painel', argumentos: { n: 7 } }])
  })

  it('banco: erro do banco, resposta fora do formato, número trocado e ambiente sem configuração viram erro', async () => {
    const comErro = clienteQueResponde({ data: null, error: { message: 'sem permissão' } })
    await expect(obterFicha(7, 'banco', comErro.cliente)).rejects.toThrow('sem permissão')
    const vazio = clienteQueResponde({ data: null, error: null })
    await expect(obterFicha(7, 'banco', vazio.cliente)).rejects.toThrow('objeto')
    const trocado = clienteQueResponde({ data: ficha(8), error: null })
    await expect(obterFicha(7, 'banco', trocado.cliente)).rejects.toThrow('número 8, esperado 7')
    await expect(obterFicha(7, 'banco', null)).rejects.toThrow('não foram configurados')
  })
})

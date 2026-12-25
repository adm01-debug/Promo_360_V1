// De onde a tela tira o texto das fichas (definições e regras de alerta).
// Esse texto não pode ir no pacote público do site (docs/decisoes/0006-fichas-fora-do-pacote.md):
//   - 'local': só no modo de desenvolvimento, lê docs/paineis/fichas/NN.json;
//   - 'banco': fora dele, pede a `api.painel(n)`, que só responde a quem entrou com as duas etapas
//     e pode ver o painel;
//   - 'desligada': a tela não pede a ficha a ninguém e mostra "aguardando implantação" (é a volta
//     de uma linha se a porta do banco precisar sair do ar).
import { supabase } from './cliente'
import { validarFicha, type Ficha } from '../paineis/fichas'

export type OrigemDasFichas = 'local' | 'banco' | 'desligada'

/**
 * Origem fora do desenvolvimento: a porta `api.painel(n)` do banco (lote F2-4). Não é variável de
 * ambiente de propósito: a publicação só recebe a URL e a chave pública.
 */
const ORIGEM_FORA_DO_DESENVOLVIMENTO = 'banco' as Exclude<OrigemDasFichas, 'local'>

export function origemDasFichas(emDesenvolvimento: boolean = import.meta.env.DEV): OrigemDasFichas {
  return emDesenvolvimento ? 'local' : ORIGEM_FORA_DO_DESENVOLVIMENTO
}

// No pacote de produção `import.meta.env.DEV` vira `false` e o empacotador descarta este ramo
// inteiro, com as 13 fichas. `scripts/conferir-pacote.ts` confere isso depois de cada build.
const fichasLocais: Record<string, () => Promise<unknown>> = import.meta.env.DEV
  ? import.meta.glob<unknown>('../../docs/paineis/fichas/*.json', { import: 'default' })
  : {}

export type FichaObtida = { estado: 'pronta'; ficha: Ficha } | { estado: 'aguardando implantação' }

async function fichaLocal(n: number): Promise<unknown> {
  const carregar = fichasLocais[`../../docs/paineis/fichas/${String(n).padStart(2, '0')}.json`]
  if (!carregar) throw new Error(`ficha do painel ${n} não encontrada`)
  return carregar()
}

/** Por que a ficha não veio do banco. A tela decide o estado por aqui, sem ler texto de erro. */
export type MotivoDaFalha = 'sem-permissao' | 'indisponivel'

export class FalhaAoLerFicha extends Error {
  readonly motivo: MotivoDaFalha

  constructor(motivo: MotivoDaFalha, mensagem: string) {
    super(mensagem)
    this.name = 'FalhaAoLerFicha'
    this.motivo = motivo
  }
}

/** O que `obterFicha` precisa do cliente do banco (o cliente de verdade e o de teste cabem aqui). */
export interface ClienteDasFichas {
  rpc(
    funcao: 'painel',
    argumentos: { p_painel: number },
  ): PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }>
}

const SEM_PERMISSAO_NO_BANCO = '42501'

async function fichaDoBanco(n: number, cliente: ClienteDasFichas | null): Promise<unknown> {
  if (!cliente) {
    throw new FalhaAoLerFicha('indisponivel', 'O sistema ainda não foi configurado. Avise o desenvolvedor.')
  }
  let resposta: Awaited<ReturnType<ClienteDasFichas['rpc']>>
  try {
    resposta = await cliente.rpc('painel', { p_painel: n })
  } catch {
    throw new FalhaAoLerFicha('indisponivel', 'Sem resposta do servidor. Confira a internet e tente de novo.')
  }
  const { data, error } = resposta
  if (!error) return data
  if (error.code === SEM_PERMISSAO_NO_BANCO) throw new FalhaAoLerFicha('sem-permissao', 'Sem acesso a este painel.')
  // O texto do erro do banco não vai para a tela; o código basta para quem for investigar.
  console.error(`leitura da ficha do painel ${n} falhou (${error.code ?? 'sem código'})`)
  throw new FalhaAoLerFicha('indisponivel', 'O servidor não conseguiu entregar este painel. Tente de novo em instantes.')
}

/** Ficha do painel `n`, já conferida. Lança erro com o motivo quando a origem responde fora do formato. */
export async function obterFicha(
  n: number,
  origem: OrigemDasFichas = origemDasFichas(),
  cliente: ClienteDasFichas | null = supabase,
): Promise<FichaObtida> {
  if (origem === 'desligada') return { estado: 'aguardando implantação' }
  const ficha = validarFicha(origem === 'local' ? await fichaLocal(n) : await fichaDoBanco(n, cliente))
  if (ficha.n !== n) throw new Error(`a ficha recebida traz o número ${ficha.n}, esperado ${n}`)
  return { estado: 'pronta', ficha }
}

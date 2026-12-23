// De onde a tela tira o texto das fichas (definições e regras de alerta).
// Esse texto não pode ir no pacote público do site (docs/decisoes/0006-fichas-fora-do-pacote.md):
//   - 'local': só no modo de desenvolvimento, lê docs/paineis/fichas/NN.json;
//   - 'banco': fora dele, pede a `api.painel(n)`, que só responde a quem entrou com as duas etapas;
//   - 'desligada': fora do desenvolvimento e sem a porta do banco publicada → "aguardando implantação".
import type { SupabaseClient } from '@supabase/supabase-js'
import { supabase } from './cliente'
import { validarFicha, type Ficha } from '../paineis/fichas'

export type OrigemDasFichas = 'local' | 'banco' | 'desligada'

/**
 * Origem fora do desenvolvimento. Fica 'desligada' enquanto `api.painel(n)` não existir no banco;
 * a etapa que publicar a porta (Fase 6) troca para 'banco'. Não é variável de ambiente de propósito:
 * a publicação só recebe a URL e a chave pública.
 */
const ORIGEM_FORA_DO_DESENVOLVIMENTO = 'desligada' as Exclude<OrigemDasFichas, 'local'>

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

async function fichaDoBanco(n: number, cliente: SupabaseClient | null): Promise<unknown> {
  if (!cliente) throw new Error('o endereço e a chave pública do banco não foram configurados')
  const { data, error } = await cliente.schema('api').rpc('painel', { n })
  if (error) throw new Error(error.message)
  return data
}

/** Ficha do painel `n`, já conferida. Lança erro com o motivo quando a origem responde fora do formato. */
export async function obterFicha(
  n: number,
  origem: OrigemDasFichas = origemDasFichas(),
  // `api.painel(n)` nasce nas etapas de painel (F6); até lá o cliente tipado não a conhece.
  cliente: SupabaseClient | null = supabase as unknown as SupabaseClient | null,
): Promise<FichaObtida> {
  if (origem === 'desligada') return { estado: 'aguardando implantação' }
  const ficha = validarFicha(origem === 'local' ? await fichaLocal(n) : await fichaDoBanco(n, cliente))
  if (ficha.n !== n) throw new Error(`a ficha recebida traz o número ${ficha.n}, esperado ${n}`)
  return { estado: 'pronta', ficha }
}

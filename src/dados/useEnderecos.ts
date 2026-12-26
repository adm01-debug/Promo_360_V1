// Onde cada sistema dono mostra a própria fila e o quadro de tarefas (`api.enderecos_das_fontes`).
// O endereço vem do dono, pela porta dele; a tela só abre. Sem endereço, o botão não existe.
import { supabase } from './cliente'
import { falhaDoBanco, useLeitura, type SituacaoDaLeitura } from './leituraDoMotor'
import { AUSENTE_NO_BANCO } from './useIndicadores'

export interface EnderecoDaFonte {
  fonte: string
  fila: string | null
  tarefas: string | null
}

const seguro = (endereco: unknown): string | null => (typeof endereco === 'string' && /^https:\/\//i.test(endereco) ? endereco : null)

export async function lerEnderecos(): Promise<EnderecoDaFonte[]> {
  if (!supabase) return []
  const { data, error } = await supabase.rpc('enderecos_das_fontes')
  if (error?.code === AUSENTE_NO_BANCO) return []
  if (error) throw falhaDoBanco('endereços dos sistemas', error.code)
  return data.map((l) => ({ fonte: l.fonte, fila: seguro(l.url_fila), tarefas: seguro(l.url_tarefas) }))
}

const SEM_ENDERECOS: EnderecoDaFonte[] = []
const pronto = (): SituacaoDaLeitura => 'pronto'
const DEZ_MINUTOS = 10 * 60_000

/** Falha na leitura só esconde os botões: nada da tela depende deles. */
export function useEnderecos(ativo: boolean, ler: typeof lerEnderecos = lerEnderecos): readonly EnderecoDaFonte[] {
  return useLeitura({ podeVer: ativo, chave: 'enderecos', vazio: SEM_ENDERECOS, ler, classificar: pronto, intervaloMs: DEZ_MINUTOS }).dados
}

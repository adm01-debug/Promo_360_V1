// O canal de aviso anônimo (Q62): quantos avisos chegaram e como terminaram, por mês. Nunca quem avisou.
import { useCallback } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type SituacaoDaLeitura } from './leituraDoMotor'
import { AUSENTE_NO_BANCO } from './useIndicadores'

export const PAINEIS_DO_CANAL: readonly number[] = [10, 11, 12]

export interface AvisoDoCanal {
  /** Primeiro dia do mês. */
  mes: string
  desfecho: string
  quantidade: number
  geradoEm: string
}

/** `null`: o banco ainda não tem o canal (migration por aplicar). */
export async function lerCanalAnonimo(painel: number): Promise<AvisoDoCanal[] | null> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('canal_anonimo', { p_painel: painel })
  if (error?.code === AUSENTE_NO_BANCO) return null
  if (error) throw falhaDoBanco('canal de aviso', error.code)
  return data.map((l) => ({ mes: l.mes, desfecho: l.desfecho, quantidade: l.quantidade, geradoEm: l.gerado_em }))
}

const AINDA_NAO_LIDO: AvisoDoCanal[] | null = null
const pronto = (): SituacaoDaLeitura => 'pronto'
const DEZ_MINUTOS = 10 * 60_000

export function useCanalAnonimo(painel: number, ativo: boolean, ler: typeof lerCanalAnonimo = lerCanalAnonimo) {
  const buscar = useCallback(() => ler(painel), [ler, painel])
  return useLeitura<AvisoDoCanal[] | null>({
    podeVer: ativo && PAINEIS_DO_CANAL.includes(painel),
    chave: `canal|${painel}`,
    vazio: AINDA_NAO_LIDO,
    ler: buscar,
    classificar: pronto,
    intervaloMs: DEZ_MINUTOS,
  })
}

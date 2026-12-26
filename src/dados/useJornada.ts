// Quantos pedidos há em cada etapa (`P01.F4.I02` aberto pelo corte `etapa`).
import { useCallback } from 'react'
import { lerAbertura, lerCortes, type LinhaDaAbertura } from './useAbertura'
import { useLeitura } from './leituraDoMotor'
import { recorteParaOBanco, type FiltrosDaLeitura } from './useIndicadores'
import { PERIODO_DO_MOTOR, type Recorte } from './useRecorte'

export const INDICADOR_DA_JORNADA = 'P01.F4.I02'
const CORTE = 'etapa'
const VAZIO: LinhaDaAbertura[] = []
const classificar = (linhas: LinhaDaAbertura[]) => (linhas.length > 0 ? ('pronto' as const) : ('sem_dado' as const))

export interface LeitoresDaJornada {
  cortes: typeof lerCortes
  lista: typeof lerAbertura
}
const DO_BANCO: LeitoresDaJornada = { cortes: lerCortes, lista: lerAbertura }

export async function lerJornada(recorte: Record<string, string>, periodo: string, ler: LeitoresDaJornada = DO_BANCO): Promise<LinhaDaAbertura[]> {
  // Sem a função no banco (`null`), ou sem nenhum número por etapa ainda, não há o que pedir.
  const cortes = await ler.cortes(1, INDICADOR_DA_JORNADA)
  if (!cortes?.some((c) => c.dimensao === CORTE)) return []
  // Com uma pessoa escolhida o banco não lista: a jornada é do pedido, não de quem.
  if (recorte.pessoa) return []
  return ler.lista(1, INDICADOR_DA_JORNADA, CORTE, recorte, periodo)
}

export function useJornada(podeVer: boolean, recorte: FiltrosDaLeitura & Pick<Recorte, 'periodo'>, leitores: LeitoresDaJornada = DO_BANCO) {
  const chave = JSON.stringify([recorteParaOBanco(recorte), PERIODO_DO_MOTOR[recorte.periodo] ?? 'este_mes'])
  const ler = useCallback(() => {
    const [filtros, periodo] = JSON.parse(chave) as [Record<string, string>, string]
    return lerJornada(filtros, periodo, leitores)
  }, [chave, leitores])
  return useLeitura({ podeVer, chave, vazio: VAZIO, ler, classificar })
}

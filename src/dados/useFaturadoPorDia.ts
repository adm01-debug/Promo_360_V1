// O faturado do mês corrente, dia a dia, do histórico que o banco guarda (`api.serie` de `P01.F2.I01`).
import { useCallback } from 'react'
import { lerSerie, type PontoDaSerie } from './useAbertura'
import { useLeitura } from './leituraDoMotor'
import { recorteParaOBanco, type FiltrosDaLeitura } from './useIndicadores'

export const INDICADOR_DO_FATURADO = 'P01.F2.I01'
const VAZIO: PontoDaSerie[] = []
const classificar = (pontos: PontoDaSerie[]) => (pontos.length > 0 ? ('pronto' as const) : ('sem_dado' as const))
const RELEITURA_MS = 5 * 60_000

/** "2027-01" no horário de São Paulo, que é o do banco. */
export const mesDeHoje = (agora: Date = new Date()) => agora.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }).slice(0, 7)

export async function lerFaturadoPorDia(recorte: Record<string, string>, mes: string, ler: typeof lerSerie = lerSerie): Promise<PontoDaSerie[]> {
  // `null`: o banco ainda não tem o histórico.
  return ((await ler(1, INDICADOR_DO_FATURADO, recorte)) ?? VAZIO).filter((p) => p.dia.startsWith(mes))
}

export function useFaturadoPorDia(podeVer: boolean, recorte: FiltrosDaLeitura, serie: typeof lerSerie = lerSerie) {
  const chave = JSON.stringify([recorteParaOBanco(recorte), mesDeHoje()])
  const ler = useCallback(() => {
    const [filtros, mes] = JSON.parse(chave) as [Record<string, string>, string]
    return lerFaturadoPorDia(filtros, mes, serie)
  }, [chave, serie])
  return useLeitura({ podeVer, chave, vazio: VAZIO, ler, classificar, intervaloMs: RELEITURA_MS })
}

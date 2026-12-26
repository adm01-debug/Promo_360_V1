import type { PontoDaSerie } from '../dados/useAbertura'
import type { Ponto } from '../design/graficos/geometria'

/** Um ponto por dia entre o primeiro e o último: dia sem leitura fica como buraco, nunca ligado por cima. */
export function pontosPorDia(serie: readonly PontoDaSerie[], fator: number): Ponto[] {
  const primeiro = serie[0]
  const ultimo = serie[serie.length - 1]
  if (!primeiro || !ultimo) return []
  const valores = new Map(serie.map((p) => [p.dia, p.valor * fator]))
  const pontos: Ponto[] = []
  for (const dia = new Date(`${primeiro.dia}T12:00:00Z`); dia.toISOString().slice(0, 10) <= ultimo.dia; dia.setUTCDate(dia.getUTCDate() + 1)) {
    const data = dia.toISOString().slice(0, 10)
    pontos.push({ data, valor: valores.get(data) ?? null })
  }
  return pontos
}

// Caixa em 13 semanas e cenários (PRV-10 e PRV-11): separa o que o Fator X publicou e compara com o mínimo
// do dono. Nenhum número de previsão é calculado aqui; a única conta é a distância até o mínimo.
import type { PrevisaoLida } from '../dados/usePrevisoes'

export const PREVISAO_DO_CAIXA = 'PRV-10'
export const PREVISAO_DOS_CENARIOS = 'PRV-11'

/** `horizonte` de cada choque do PRV-11, um por vez (`docs/contratos/livro-de-previsoes.md`). */
export const CENARIOS_DE_CAIXA: Readonly<Record<string, string>> = {
  atraso: 'Todos atrasam mais',
  'maior-cliente': 'O maior cliente não paga',
  'vendas-metade': 'Vendas novas caem pela metade',
}

export type LinhaComValor = PrevisaoLida & { valor: number; horizonte: string }
const temValor = (l: PrevisaoLida): l is LinhaComValor => l.valor !== null && l.horizonte !== null && l.situacao === 'pronto'

/** As semanas do caso mais provável, em ordem. Vazio = o Fator X não publicou por semana. */
export const semanasDoCaixa = (linhas: PrevisaoLida[]) =>
  linhas
    .filter(temValor)
    .filter((l) => /^semana-\d{2}$/.test(l.horizonte) && (l.cenario ?? 'base') === 'base')
    .sort((a, b) => a.horizonte.localeCompare(b.horizonte))

export const cenariosDoCaixa = (linhas: PrevisaoLida[]) => linhas.filter(temValor).filter((l) => l.horizonte in CENARIOS_DE_CAIXA)

/** A semana de menor saldo e a primeira abaixo do mínimo (sem mínimo definido, não há essa segunda). */
export function apertos(semanas: LinhaComValor[], minimo: number | null) {
  const maisApertada = semanas.reduce<LinhaComValor | null>((menor, l) => (menor === null || l.valor < menor.valor ? l : menor), null)
  return { maisApertada, cruza: minimo === null ? null : (semanas.find((l) => l.valor < minimo) ?? null) }
}

/** "2027-01-09" → "09/01". */
export const diaEMes = (iso: string | null) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : '—')

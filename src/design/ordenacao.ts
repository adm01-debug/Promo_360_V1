// Ordenação das listas da casa. Linha sem dado vai sempre para o fim, em qualquer direção.

export type Direcao = 'crescente' | 'decrescente'

export function ordenarPorNumero<T>(itens: readonly T[], valorDe: (item: T) => number | null, direcao: Direcao): T[] {
  const comValor = itens.filter((item) => valorDe(item) !== null)
  const semValor = itens.filter((item) => valorDe(item) === null)
  const fator = direcao === 'crescente' ? 1 : -1
  comValor.sort((a, b) => ((valorDe(a) ?? 0) - (valorDe(b) ?? 0)) * fator)
  return [...comValor, ...semValor]
}

export function ordenarPorTexto<T>(itens: readonly T[], textoDe: (item: T) => string, direcao: Direcao): T[] {
  const fator = direcao === 'crescente' ? 1 : -1
  return [...itens].sort((a, b) => textoDe(a).localeCompare(textoDe(b), 'pt-BR') * fator)
}

/** Fica com o primeiro item de cada chave, na ordem recebida. */
export function umPorChave<T>(itens: readonly T[], chaveDe: (item: T) => string): T[] {
  const vistas = new Set<string>()
  return itens.filter((item) => {
    const chave = chaveDe(item)
    if (vistas.has(chave)) return false
    vistas.add(chave)
    return true
  })
}

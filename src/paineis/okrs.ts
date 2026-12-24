// Os OKRs da ficha, separados em objetivo e resultados-chave. Nada é reescrito: só cortado.

export interface Objetivo {
  objetivo: string
  resultados: string[]
}

/** Corta em "; " fora de parênteses. */
function separarResultados(texto: string): string[] {
  const partes: string[] = []
  let nivel = 0
  let inicio = 0
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] === '(') nivel++
    else if (texto[i] === ')') nivel--
    else if (texto[i] === ';' && nivel === 0) {
      partes.push(texto.slice(inicio, i))
      inicio = i + 1
    }
  }
  partes.push(texto.slice(inicio))
  return partes.map((p) => p.trim().replace(/\.$/, '')).filter(Boolean)
}

/** Linhas com o mesmo objetivo (painéis 6 a 10) viram um objetivo com vários resultados-chave. */
export function objetivosDaFicha(linhas: readonly string[]): Objetivo[] {
  const objetivos = new Map<string, string[]>()
  for (const linha of linhas) {
    const traco = linha.indexOf(' — ')
    const corte = traco >= 0 ? traco : linha.indexOf(': ')
    const objetivo = corte < 0 ? linha.trim() : linha.slice(0, corte).trim()
    const resto = corte < 0 ? '' : linha.slice(corte + (traco >= 0 ? 3 : 2))
    const atuais = objetivos.get(objetivo) ?? []
    objetivos.set(objetivo, [...atuais, ...separarResultados(resto)])
  }
  return [...objetivos].map(([objetivo, resultados]) => ({ objetivo, resultados }))
}

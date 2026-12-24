// Contas de desenho dos gráficos próprios. Só posição na tela: nenhuma soma nem percentual de negócio.

export interface Ponto {
  /** Data do ponto (ISO). */
  data: string
  valor: number | null
}

export interface PontoNaTela {
  x: number
  y: number
  indice: number
}

/** Posição de cada ponto com valor; buraco na série fica de fora (nunca é interpolado). */
export function posicoes(pontos: readonly Ponto[], largura: number, altura: number, margem = 3): (PontoNaTela | null)[] {
  const valores = pontos.map((p) => p.valor).filter((v): v is number => v !== null && Number.isFinite(v))
  if (valores.length === 0) return pontos.map(() => null)
  const minimo = Math.min(...valores)
  const maximo = Math.max(...valores)
  const faixa = maximo - minimo
  const passo = pontos.length > 1 ? (largura - margem * 2) / (pontos.length - 1) : 0
  return pontos.map((ponto, indice) => {
    if (ponto.valor === null || !Number.isFinite(ponto.valor)) return null
    const proporcao = faixa === 0 ? 0.5 : (ponto.valor - minimo) / faixa
    return {
      x: pontos.length > 1 ? margem + passo * indice : largura / 2,
      y: altura - margem - proporcao * (altura - margem * 2),
      indice,
    }
  })
}

/** Corta a série nos buracos: cada trecho contínuo vira um traço separado. */
export function trechos<T>(itens: readonly (T | null)[]): T[][] {
  const grupos: T[][] = []
  let atual: T[] = []
  for (const item of itens) {
    if (item === null) {
      if (atual.length > 0) grupos.push(atual)
      atual = []
    } else {
      atual.push(item)
    }
  }
  if (atual.length > 0) grupos.push(atual)
  return grupos
}

const arredondar = (n: number) => Math.round(n * 100) / 100

export const caminhoDaLinha = (pontos: readonly PontoNaTela[]): string =>
  pontos.map((p, i) => `${i === 0 ? 'M' : 'L'}${arredondar(p.x)} ${arredondar(p.y)}`).join(' ')

export function caminhoDaArea(pontos: readonly PontoNaTela[], base: number): string {
  const primeiro = pontos[0]
  const ultimo = pontos[pontos.length - 1]
  if (!primeiro || !ultimo) return ''
  return `${caminhoDaLinha(pontos)} L${arredondar(ultimo.x)} ${base} L${arredondar(primeiro.x)} ${base} Z`
}

/** Linha suave entre os pontos: cada trecho é uma curva com as alças na horizontal (não passa do ponto). */
export const caminhoSuave = (pontos: readonly PontoNaTela[]): string =>
  pontos
    .map((p, i) => {
      const anterior = pontos[i - 1]
      if (!anterior) return `M${arredondar(p.x)} ${arredondar(p.y)}`
      const meio = arredondar((anterior.x + p.x) / 2)
      return `C${meio} ${arredondar(anterior.y)} ${meio} ${arredondar(p.y)} ${arredondar(p.x)} ${arredondar(p.y)}`
    })
    .join(' ')

export function caminhoDaAreaSuave(pontos: readonly PontoNaTela[], base: number): string {
  const primeiro = pontos[0]
  const ultimo = pontos[pontos.length - 1]
  if (!primeiro || !ultimo) return ''
  return `${caminhoSuave(pontos)} L${arredondar(ultimo.x)} ${base} L${arredondar(primeiro.x)} ${base} Z`
}

/** Trecho de circunferência para `stroke-dasharray`: quanto pintar e a volta inteira. */
export function tracoDoArco(raio: number, parte: number, fracaoDaVolta = 1): string {
  const volta = 2 * Math.PI * raio
  const limitada = Math.min(1, Math.max(0, Number.isFinite(parte) ? parte : 0))
  return `${arredondar(limitada * volta * fracaoDaVolta)} ${arredondar(volta)}`
}

// Tema único dos gráficos, tirado dos tokens. Vale para os desenhos próprios (SVG) e, quando houver
// dado real para desenhar série grande, para a biblioteca de gráficos (docs/decisoes/0009-graficos.md).
import { temaAtivo, type Tema } from '../tema'

const token = (nome: string, alfa?: number) =>
  alfa === undefined ? `rgb(var(--${nome}))` : `rgb(var(--${nome}) / ${alfa})`

export interface TemaDosGraficos {
  tema: Tema
  /** Série principal: a cor de destaque. Ela não indica estado. */
  serie: string
  /** Barra ou ponto em foco (o mais recente). */
  serieEmFoco: string
  /** Séries de comparação: neutras, do mais forte ao mais fraco. */
  neutros: readonly string[]
  grade: string
  eixo: string
  fonte: { familia: string; tamanho: number; cor: string }
  dica: { fundo: string; texto: string; borda: string; raio: number }
  /** Opacidade do alto do degradê sob a linha e nas barras. */
  areaOpacidade: number
  /** Opacidade das barras fora de foco. */
  barraOpacidade: number
  larguraDaLinha: number
  /** Traço da grade pontilhada. */
  tracejado: string
  /** No escuro, linha e anel ganham um brilho leve (classe `grafico-brilho`). */
  brilho: boolean
}

const COMUM = {
  serie: token('destaque'),
  serieEmFoco: token('destaque'),
  eixo: token('suave'),
  fonte: { familia: '"Inter Variable", Inter, system-ui, sans-serif', tamanho: 11, cor: token('suave') },
  larguraDaLinha: 2,
  tracejado: '2 4',
} as const

/** Tema dos gráficos para o tema pedido; sem argumento, lê o tema ativo da página. */
export function temaDosGraficos(tema: Tema = temaAtivo()): TemaDosGraficos {
  if (tema === 'escuro') {
    return {
      ...COMUM,
      tema,
      neutros: [token('texto', 0.7), token('texto', 0.45), token('texto', 0.25)],
      grade: token('texto', 0.1),
      dica: { fundo: token('relevo'), texto: token('texto'), borda: token('texto', 0.14), raio: 10 },
      areaOpacidade: 0.3,
      barraOpacidade: 0.55,
      brilho: true,
    }
  }
  return {
    ...COMUM,
    tema,
    neutros: [token('texto', 0.75), token('texto', 0.5), token('texto', 0.28)],
    grade: token('texto', 0.12),
    dica: { fundo: token('texto'), texto: token('superficie'), borda: token('texto'), raio: 10 },
    areaOpacidade: 0.38,
    barraOpacidade: 0.7,
    brilho: false,
  }
}

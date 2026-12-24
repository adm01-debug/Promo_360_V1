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
  grade: 'var(--grade)',
  dica: { fundo: token('bolha'), texto: token('bolha-texto'), borda: token('bolha'), raio: 8 },
  areaOpacidade: 0.28,
  larguraDaLinha: 2,
  tracejado: '4 4',
} as const

/** As seis cores de série, para gráfico com mais de uma série (a primeira é a mais clara). */
export const CORES_DE_SERIE = [1, 2, 3, 4, 5, 6].map((n) => token(`serie-${n}`)) as readonly string[]

/** Tema dos gráficos para o tema pedido; sem argumento, lê o tema ativo da página. */
export function temaDosGraficos(tema: Tema = temaAtivo()): TemaDosGraficos {
  if (tema === 'escuro') {
    return {
      ...COMUM,
      tema,
      neutros: [token('texto', 0.7), token('texto', 0.45), token('texto', 0.25)],
      barraOpacidade: 1,
      brilho: true,
    }
  }
  return {
    ...COMUM,
    tema,
    neutros: [token('texto', 0.75), token('texto', 0.5), token('texto', 0.28)],
    barraOpacidade: 1,
    brilho: false,
  }
}

/** Cores das fatias da rosca, na ordem: destaque, verde da série e o tom fechado. Não dizem estado. */
export const COR_DA_FATIA = [token('destaque'), token('destaque-verde'), token('destaque-profundo')] as const

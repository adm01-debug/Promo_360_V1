import { useId } from 'react'

/** A forma do gráfico que o lugar vai ter quando a fonte for ligada. */
export type TipoDeSilhueta = 'barras' | 'linha' | 'anel' | 'medidor' | 'rosca' | 'barra-meta'

export const TIPOS_DE_SILHUETA: readonly TipoDeSilhueta[] = ['barras', 'linha', 'anel', 'medidor', 'rosca', 'barra-meta']

interface Propriedades {
  tipo: TipoDeSilhueta
  /** `faixa` ocupa a largura toda (rodapé do cartão); `selo` é o quadrado ao lado do texto. */
  formato?: 'faixa' | 'selo'
  className?: string
}

const TRACO = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeDasharray: '3 4',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
} as const

/** Alturas fixas do desenho: é só a forma, igual em todo cartão — não vem de dado nenhum. */
const BARRAS = [0.42, 0.62, 0.5, 0.74, 0.58, 0.82, 0.66, 0.9, 0.72, 0.56, 0.8, 0.68]
const LINHA = 'M2 60 C 24 58, 34 40, 56 44 S 92 62, 114 46 S 150 18, 172 30 S 214 34, 238 12'

function arco(cx: number, cy: number, raio: number, de: number, ate: number): string {
  const ponto = (graus: number) => {
    const rad = ((graus - 90) * Math.PI) / 180
    return `${(cx + raio * Math.cos(rad)).toFixed(2)} ${(cy + raio * Math.sin(rad)).toFixed(2)}`
  }
  return `M${ponto(de)} A${raio} ${raio} 0 ${ate - de > 180 ? 1 : 0} 1 ${ponto(ate)}`
}

/**
 * Silhueta do gráfico em traço fantasma: contorno pontilhado, sem valor, sem eixo e sem número.
 * É só decoração (`aria-hidden`): quem diz o estado é o texto ao lado ("aguardando implantação").
 */
export function Silhueta({ tipo, formato = 'faixa', className = '' }: Propriedades) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const degrade = `p360-fantasma-${id}`
  const redondo = tipo === 'anel' || tipo === 'medidor' || tipo === 'rosca'
  const estica = !redondo && formato === 'faixa'
  const caixa = redondo ? (tipo === 'medidor' ? '0 0 120 70' : '0 0 80 80') : tipo === 'barra-meta' ? '0 0 240 40' : '0 0 240 72'

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-silhueta={tipo}
      viewBox={caixa}
      preserveAspectRatio={estica ? 'none' : 'xMidYMid meet'}
      className={`block text-suave/60 ${className}`.trim()}
    >
      <defs>
        <linearGradient id={degrade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(var(--destaque))" stopOpacity={0.16} />
          <stop offset="100%" stopColor="rgb(var(--destaque))" stopOpacity={0} />
        </linearGradient>
      </defs>

      {tipo === 'barras' &&
        BARRAS.map((altura, i) => {
          const largura = 240 / BARRAS.length
          const h = altura * 62
          return (
            <rect
              key={i}
              x={i * largura + largura * 0.22}
              y={70 - h}
              width={largura * 0.56}
              height={h}
              rx={4}
              {...TRACO}
              fill={`url(#${degrade})`}
            />
          )
        })}

      {tipo === 'linha' && (
        <>
          <path d="M2 24 H238 M2 46 H238 M2 68 H238" {...TRACO} strokeDasharray="1 6" opacity={0.6} />
          <path d={`${LINHA} L238 70 L2 70 Z`} fill={`url(#${degrade})`} stroke="none" />
          <path d={LINHA} {...TRACO} strokeWidth={1.5} />
        </>
      )}

      {tipo === 'anel' && (
        <>
          <circle cx={40} cy={40} r={31} {...TRACO} strokeWidth={7} strokeDasharray="2 5" opacity={0.55} />
          <circle cx={40} cy={40} r={19} {...TRACO} strokeWidth={5} strokeDasharray="2 5" opacity={0.4} />
        </>
      )}

      {tipo === 'rosca' && (
        <>
          <path d={arco(40, 40, 30, 6, 136)} {...TRACO} strokeWidth={9} strokeDasharray="2 5" opacity={0.6} />
          <path d={arco(40, 40, 30, 148, 244)} {...TRACO} strokeWidth={9} strokeDasharray="2 5" opacity={0.45} />
          <path d={arco(40, 40, 30, 256, 354)} {...TRACO} strokeWidth={9} strokeDasharray="2 5" opacity={0.3} />
        </>
      )}

      {tipo === 'medidor' && (
        <>
          <path d={arco(60, 62, 50, -90, 90)} {...TRACO} strokeWidth={9} strokeDasharray="2 5" opacity={0.55} />
          <path d="M60 62 L60 22" {...TRACO} strokeDasharray="1 4" />
          <circle cx={60} cy={62} r={3.5} {...TRACO} strokeDasharray="0" />
        </>
      )}

      {tipo === 'barra-meta' && (
        <>
          <rect x={1} y={12} width={238} height={16} rx={8} {...TRACO} />
          <rect x={1} y={12} width={96} height={16} rx={8} fill={`url(#${degrade})`} stroke="none" />
          <path d="M97 12 V28 M150 12 V28" {...TRACO} strokeDasharray="1 3" />
          <path d="M200 4 V36" {...TRACO} strokeDasharray="0" strokeWidth={1.5} />
        </>
      )}
    </svg>
  )
}

/** Traço parado no lugar de um texto ou número que ainda não existe. Não pisca. */
export function TracoFantasma({ largura = '4rem', alto = false }: { largura?: string; alto?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-traco-fantasma
      style={{ width: largura }}
      className={`inline-block max-w-full rounded-pilula bg-suave/20 align-middle ${alto ? 'h-5' : 'h-2.5'}`}
    />
  )
}

import { useId, type ReactNode } from 'react'
import { COR_DA_FATIA } from './graficos/tema'

export interface FatiaDaRosca {
  rotulo: string
  valor: number
  /** Parte que ainda é previsão: sai hachurada, para não se confundir com o que já aconteceu. */
  prevista?: boolean
}

interface Propriedades {
  /** O que a rosca mostra, com os valores em texto: é o texto alternativo. */
  rotulo: string
  fatias: readonly FatiaDaRosca[]
  /** O todo. Maior que a soma das fatias, o que falta fica na cor da trilha. Sem ele, o todo é a soma. */
  total?: number | null
  tamanho?: number
  /** Conteúdo do centro (o número em texto). */
  children?: ReactNode
}

const RAIO = 76
const TRACO = 38
const VOLTA = 2 * Math.PI * RAIO
/** Folga entre as fatias, na escala de 190 do desenho. */
const FOLGA = 3.3

/** Rosca de traço largo, com as fatias separadas por uma folga. SVG próprio. */
export function Rosca({ rotulo, fatias, total, tamanho = 190, children }: Propriedades) {
  const id = `p360-hachura-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const soma = fatias.reduce((acumulado, fatia) => acumulado + Math.max(0, fatia.valor), 0)
  const todo = Math.max(soma, total ?? 0, Number.EPSILON)
  // Onde cada fatia começa: a soma das que vieram antes.
  const comprimentos = fatias.map((fatia) => (Math.max(0, fatia.valor) / todo) * VOLTA)
  const inicios = comprimentos.map((_, i) => FOLGA / 2 + comprimentos.slice(0, i).reduce((a, b) => a + b, 0))

  return (
    <div data-rosca className="relative inline-flex shrink-0 items-center justify-center" style={{ width: tamanho, height: tamanho }}>
      <svg role="img" aria-label={rotulo} viewBox="0 0 190 190" className="h-full w-full">
        <title>{rotulo}</title>
        <defs>
          <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="rgb(var(--destaque) / 0.22)" />
            <rect width="2" height="6" fill="rgb(var(--destaque) / 0.85)" />
          </pattern>
        </defs>
        <g transform="rotate(-90 95 95)" fill="none" strokeWidth={TRACO}>
          <circle data-pista cx={95} cy={95} r={RAIO} stroke="currentColor" className="text-trilha" />
          {fatias.map((fatia, i) => {
            const visivel = Math.max((comprimentos[i] ?? 0) - FOLGA, 0)
            const deslocamento = -(inicios[i] ?? 0)
            if (visivel === 0) return null
            return (
              <circle
                key={fatia.rotulo}
                data-fatia={fatia.prevista ? 'prevista' : 'realizada'}
                cx={95}
                cy={95}
                r={RAIO}
                stroke={fatia.prevista ? `url(#${id})` : COR_DA_FATIA[i % COR_DA_FATIA.length]}
                strokeDasharray={`${visivel.toFixed(2)} ${VOLTA.toFixed(2)}`}
                strokeDashoffset={deslocamento.toFixed(2)}
              />
            )
          })}
        </g>
      </svg>
      {children && <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>}
    </div>
  )
}

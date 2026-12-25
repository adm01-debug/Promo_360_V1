import { useId } from 'react'
import { Icone } from './Icone'
import type { NomeDoIcone } from './icones'

/** Disco e desenho, em px: o desenho acompanha a altura do texto ao lado (16, 20 e 24). */
const MEDIDA = {
  pequeno: { disco: 28, icone: 16, selo: 40 },
  medio: { disco: 32, icone: 20, selo: 44 },
  grande: { disco: 40, icone: 24, selo: 44 },
  /** Ponto focal do cartão largo do painel. */
  emblema: { disco: 96, icone: 40, selo: 44 },
} as const

const GLIFO = {
  destaque: ['var(--chip-glifo-alto)', 'var(--chip-glifo-baixo)'],
  ambar: ['var(--chip-glifo-ambar-alto)', 'var(--chip-glifo-ambar-baixo)'],
  neutro: ['var(--chip-glifo-neutro-alto)', 'var(--chip-glifo-neutro-baixo)'],
} as const

interface Propriedades {
  icone: NomeDoIcone
  tamanho?: keyof typeof MEDIDA
  /** Cor do anel e do desenho. Só decoração: nenhuma delas diz estado. */
  tom?: keyof typeof GLIFO
  /** Selo quadrado de canto arredondado (ao lado do título da página) no lugar do disco. */
  quadrado?: boolean
  className?: string
}

/**
 * Disco de ícone: disco em degradê de três paradas com brilho, anel de 1 px na cor de destaque e o
 * desenho com degradê claro→escuro e sombra. Só decoração: não diz estado.
 */
export function ChipDeIcone({ icone, tamanho = 'medio', tom = 'destaque', quadrado = false, className = '' }: Propriedades) {
  const id = `p360-glifo-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const medida = MEDIDA[tamanho]

  if (quadrado) {
    return (
      <span aria-hidden="true" data-chip="selo" className={`selo-icone ${className}`.trim()} style={{ width: medida.selo, height: medida.selo }}>
        <Icone nome={icone} tamanho={24} />
      </span>
    )
  }

  const [alto, baixo] = GLIFO[tom]
  return (
    <span
      aria-hidden="true"
      data-chip="disco"
      data-tom={tom}
      className={`chip-icone ${className}`.trim()}
      style={{ width: medida.disco, height: medida.disco }}
    >
      <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
        <defs>
          {/* O degradê vale para a caixa de 24 do desenho, de cima a baixo. */}
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="22">
            <stop offset="0%" style={{ stopColor: alto }} />
            <stop offset="100%" style={{ stopColor: baixo }} />
          </linearGradient>
        </defs>
      </svg>
      <span data-glifo-caixa className="contents">
        <Icone nome={icone} tamanho={medida.icone} traco={tamanho === 'emblema' ? 1.5 : 2} cor={`url(#${id})`} />
      </span>
    </span>
  )
}

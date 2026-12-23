import { Icone } from './Icone'
import type { NomeDoIcone } from './icones'

const MEDIDA = {
  pequeno: { caixa: 'h-8 w-8', icone: 16 },
  medio: { caixa: 'h-10 w-10', icone: 20 },
  grande: { caixa: 'h-12 w-12', icone: 24 },
} as const

interface Propriedades {
  icone: NomeDoIcone
  tamanho?: keyof typeof MEDIDA
  /** Quadrado de canto arredondado (título de seção) no lugar do círculo. */
  quadrado?: boolean
  className?: string
}

/** Ícone sobre a cor de destaque translúcida, com anel fino. Só decoração: não diz estado. */
export function ChipDeIcone({ icone, tamanho = 'medio', quadrado = false, className = '' }: Propriedades) {
  const medida = MEDIDA[tamanho]
  return (
    <span
      aria-hidden="true"
      data-chip
      className={`chip-icone shrink-0 ${medida.caixa} ${quadrado ? '!rounded-controle' : ''} ${className}`.trim()}
    >
      <Icone nome={icone} tamanho={medida.icone} />
    </span>
  )
}

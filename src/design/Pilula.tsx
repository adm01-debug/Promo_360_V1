import type { ReactNode } from 'react'
import { Icone } from './Icone'
import type { NomeDoIcone } from './icones'
import { CLASSE_DO_TOM, type Tom } from './estado'

interface Propriedades {
  /** O texto é obrigatório: a pílula nunca diz algo só pela cor. */
  children: ReactNode
  tom?: Tom
  icone?: NomeDoIcone
  className?: string
}

export function Pilula({ children, tom = 'neutro', icone, className = '' }: Propriedades) {
  return (
    <span
      data-tom={tom}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-pilula px-2.5 py-1 text-legenda font-semibold ${CLASSE_DO_TOM[tom]} ${className}`.trim()}
    >
      {icone && <Icone nome={icone} tamanho={16} />}
      {children}
    </span>
  )
}

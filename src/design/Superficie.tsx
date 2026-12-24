import type { HTMLAttributes, ReactNode } from 'react'
import { useVidro } from './useAparencia'

/** `vidro` é o cartão da casa (sólido, borda fina, brilho sutil); `solida` não tem brilho; `relevo` é um degrau acima. */
export type NivelDaSuperficie = 'vidro' | 'solida' | 'relevo'

const CLASSE_DO_NIVEL: Record<NivelDaSuperficie, string> = {
  vidro: 'vidro',
  solida: 'superficie-solida',
  relevo: 'superficie-relevo',
}

const CLASSE_DO_RESPIRO = { nenhum: '', normal: 'p-5', amplo: 'p-6' } as const

interface Propriedades extends HTMLAttributes<HTMLElement> {
  nivel?: NivelDaSuperficie
  /** Elemento usado na marcação. */
  como?: 'div' | 'section' | 'article' | 'aside' | 'header' | 'li'
  respiro?: keyof typeof CLASSE_DO_RESPIRO
  children?: ReactNode
}

export function Superficie({
  nivel = 'vidro',
  como: Elemento = 'div',
  respiro = 'normal',
  className = '',
  children,
  ...resto
}: Propriedades) {
  const vidro = useVidro()
  // Com a preferência "desempenho", o cartão vira a superfície sólida.
  const efetivo: NivelDaSuperficie = nivel === 'vidro' && vidro === 'desligado' ? 'solida' : nivel
  return (
    <Elemento
      data-superficie={efetivo}
      className={`${CLASSE_DO_NIVEL[efetivo]} ${CLASSE_DO_RESPIRO[respiro]} ${className}`.trim()}
      {...resto}
    >
      {children}
    </Elemento>
  )
}

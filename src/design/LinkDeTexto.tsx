import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

const CLASSE =
  'inline-flex min-h-controle-p items-center rounded-bolha text-corpo font-medium text-texto underline underline-offset-2 hover:text-destaque-texto'

type Propriedades = { children: ReactNode; className?: string } & (
  | { para: string; aoClicar?: undefined }
  | { aoClicar: () => void; para?: undefined }
)

/** Ligação em forma de texto: leva a uma tela (`para`) ou faz algo aqui mesmo (`aoClicar`). */
export function LinkDeTexto({ children, className = '', para, aoClicar }: Propriedades) {
  const classe = `${CLASSE} ${className}`.trim()
  if (para !== undefined) {
    return (
      <Link to={para} className={classe}>
        {children}
      </Link>
    )
  }
  return (
    <button type="button" className={classe} onClick={aoClicar}>
      {children}
    </button>
  )
}

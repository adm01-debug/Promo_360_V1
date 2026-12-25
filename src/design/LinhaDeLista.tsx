import type { LiHTMLAttributes, ReactNode } from 'react'

interface Propriedades extends LiHTMLAttributes<HTMLLIElement> {
  /** Disco, selo ou ponto de estado, à esquerda. */
  marca: ReactNode
  /** Botão, pílula ou hora, à direita. */
  acao?: ReactNode
  children: ReactNode
}

/** Linha das listas do painel: marca, texto em uma ou duas linhas e ação. Uma só altura mínima (40 px). */
export function LinhaDeLista({ marca, acao, children, className = '', ...resto }: Propriedades) {
  return (
    <li {...resto} className={`linha-de-lista flex min-h-controle-m items-center gap-3 px-3 py-1 ${className}`.trim()}>
      {marca}
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      {acao}
    </li>
  )
}

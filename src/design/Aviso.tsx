import type { ReactNode } from 'react'

const TOM = {
  erro: 'bg-erro-fundo text-erro-texto',
  neutro: 'bg-cinza-fundo text-cinza-texto',
  sucesso: 'bg-ok-fundo text-ok-texto',
} as const

interface Propriedades {
  tom?: keyof typeof TOM
  className?: string
  children: ReactNode
}

/** Mensagem da tela em um quadro só: erro interrompe o leitor de tela; os outros tons esperam a vez. */
export function Aviso({ tom = 'erro', className = '', children }: Propriedades) {
  return (
    <p role={tom === 'erro' ? 'alert' : 'status'} className={`rounded-controle px-3 py-2 text-corpo ${TOM[tom]} ${className}`.trim()}>
      {children}
    </p>
  )
}

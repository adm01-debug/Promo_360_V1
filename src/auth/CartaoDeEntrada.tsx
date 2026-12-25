import type { ReactNode } from 'react'
import { Marca } from '../casca/Marca'
import { Superficie } from '../design/Superficie'
import { useTituloDaPagina } from '../useTituloDaPagina'

interface Propriedades {
  titulo: string
  /** Frase de apoio, logo abaixo do título. */
  apoio?: string
  children: ReactNode
}

/** O cartão das três telas de entrada: marca, título e o conteúdo da vez. */
export function CartaoDeEntrada({ titulo, apoio, children }: Propriedades) {
  useTituloDaPagina(titulo)
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Superficie como="section" respiro="amplo" className="flex w-full max-w-md flex-col gap-6">
        <header className="flex flex-col gap-3">
          <Marca />
          <div className="flex flex-col gap-1">
            <h1 className="text-titulo font-semibold text-texto">{titulo}</h1>
            {apoio && <p className="text-corpo text-suave">{apoio}</p>}
          </div>
        </header>
        {children}
      </Superficie>
    </main>
  )
}

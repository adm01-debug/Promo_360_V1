import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { VOLTAR } from './textos'

/** Título de uma tela de detalhe, com o caminho de volta para o painel de onde se veio. */
export function CabecalhoDoDetalhe({ titulo, nota, children }: { titulo: string; nota: string; children?: ReactNode }) {
  const navegar = useNavigate()
  return (
    <header className="flex flex-col items-start gap-2">
      <button type="button" className="botao-leve" onClick={() => void navegar(-1)}>
        {VOLTAR}
      </button>
      <h1 className="text-cabecalho font-semibold tracking-tight">{titulo}</h1>
      <p className="text-corpo text-suave">{nota}</p>
      {children}
    </header>
  )
}

import { useNavigate } from 'react-router-dom'
import { PaginaDeEstado } from './PaginaDeEstado'

export function PaginaNaoEncontrada() {
  const navegar = useNavigate()
  return (
    <PaginaDeEstado
      aba="Página não encontrada"
      tipo="sem-dado"
      titulo="Página não encontrada"
      acao={{ rotulo: 'Voltar ao início', icone: 'visao-geral', aoAcionar: () => void navegar('/') }}
    />
  )
}

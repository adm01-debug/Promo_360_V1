import { Link } from 'react-router-dom'
import { comRecorte, semFiltros, type Recorte } from '../dados/useRecorte'
import { ABRIR_A_FICHA, ABRIR_O_PEDIDO } from '../detalhe/textos'

/** Com uma pessoa ou um pedido escolhido no filtro, o caminho para a tela de detalhe dele. */
export function AbrirDetalhe({ recorte }: { recorte: Recorte }) {
  // Só o período acompanha: os filtros do painel não valem no detalhe.
  const busca = comRecorte(new URLSearchParams(), semFiltros(recorte)).toString()
  const pedido = recorte.filtros?.pedido
  if (!recorte.pessoa && !pedido) return null
  return (
    <nav aria-label="Detalhe do filtro" className="flex flex-wrap gap-2 pb-3">
      {recorte.pessoa && (
        <Link className="botao-leve" to={`/pessoa/${encodeURIComponent(recorte.pessoa)}${busca && `?${busca}`}`}>
          {ABRIR_A_FICHA}
        </Link>
      )}
      {pedido && (
        <Link className="botao-leve" to={`/pedido/${encodeURIComponent(pedido)}${busca && `?${busca}`}`}>
          {ABRIR_O_PEDIDO}
        </Link>
      )}
    </nav>
  )
}

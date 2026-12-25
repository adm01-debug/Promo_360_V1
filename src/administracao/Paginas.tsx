export const POR_PAGINA = 50

/** Anterior e próxima. A paginação é do banco: a tela só pede a próxima fatia. */
export function Paginas({ pagina, naPagina, aoMudar }: { pagina: number; naPagina: number; aoMudar: (pagina: number) => void }) {
  if (pagina === 0 && naPagina < POR_PAGINA) return null
  return (
    <nav aria-label="Páginas" className="flex items-center gap-3">
      <button type="button" className="botao-leve" disabled={pagina === 0} onClick={() => aoMudar(pagina - 1)}>
        Mais recentes
      </button>
      <span className="text-corpo text-suave">Página {pagina + 1}</span>
      <button type="button" className="botao-leve" disabled={naPagina < POR_PAGINA} onClick={() => aoMudar(pagina + 1)}>
        Mais antigos
      </button>
    </nav>
  )
}

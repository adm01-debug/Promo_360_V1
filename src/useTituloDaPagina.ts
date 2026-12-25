import { useEffect } from 'react'

/** Nome da página na aba do navegador: "Financeiro · Promo 360". */
export function useTituloDaPagina(nome: string) {
  useEffect(() => {
    document.title = `${nome} · Promo 360`
  }, [nome])
}

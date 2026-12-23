// Liga o endereço de cada painel (`/painel/<endereço>`) à página que o desenha.
// Hoje os 13 apontam para a página genérica, desenhada pela ficha. Cada painel ganha a própria
// pasta `src/paineis/<nn-nome>/` na sua etapa (F6 e F7) e troca aqui a sua linha.
import { createElement, type ComponentType } from 'react'
import { useParams } from 'react-router-dom'
import { PAINEIS } from './fichas'
import { PaginaPainel } from './PaginaPainel'

export const PAGINA_DO_PAINEL: Readonly<Record<string, ComponentType>> = Object.fromEntries(
  PAINEIS.map((painel) => [painel.slug, PaginaPainel]),
)

/** Página registrada para o endereço; endereço desconhecido cai na genérica, que responde "Painel não encontrado". */
export function paginaDoEndereco(slug: string | undefined): ComponentType {
  return (slug !== undefined && Object.hasOwn(PAGINA_DO_PAINEL, slug) ? PAGINA_DO_PAINEL[slug] : undefined) ?? PaginaPainel
}

/** Elemento da rota `painel/:slug`. */
export function RotaDoPainel() {
  const { slug } = useParams()
  return createElement(paginaDoEndereco(slug))
}

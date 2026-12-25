import type { ComponentProps } from 'react'
import { EstadoVazio } from './design/EstadoVazio'
import { useTituloDaPagina } from './useTituloDaPagina'

type Propriedades = Omit<ComponentProps<typeof EstadoVazio>, 'tamanho' | 'nivel'> & {
  /** Nome na aba do navegador. */
  aba: string
}

/** Tela inteira que só tem um estado para mostrar: carregando, sem acesso, erro ou página inexistente. */
export function PaginaDeEstado({ aba, ...estado }: Propriedades) {
  useTituloDaPagina(aba)
  return <EstadoVazio {...estado} tamanho="pagina" nivel="h1" />
}

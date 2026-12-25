import { useSyncExternalStore } from 'react'

const CONSULTA = '(max-width: 767.98px)'
const consulta = () => (typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA) : null)

function assinar(avisar: () => void) {
  const midia = consulta()
  midia?.addEventListener('change', avisar)
  return () => midia?.removeEventListener('change', avisar)
}

/** Janela abaixo de 768 px: a barra lateral fica só com os ícones, para o conteúdo caber sem rolar de lado. */
export const useJanelaEstreita = () => useSyncExternalStore(assinar, () => consulta()?.matches ?? false)

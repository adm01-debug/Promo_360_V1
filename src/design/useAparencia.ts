import { useSyncExternalStore } from 'react'
import { assinarAparencia, temaAtivo, vidroAtivo, type Tema, type Vidro } from './tema'

/** Tema em vigor; o componente redesenha quando ele muda. */
export function useTema(): Tema {
  return useSyncExternalStore(assinarAparencia, temaAtivo, () => 'claro')
}

/** Preferência de desempenho em vigor. */
export function useVidro(): Vidro {
  return useSyncExternalStore(assinarAparencia, vidroAtivo, () => 'ligado')
}

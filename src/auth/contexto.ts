import { createContext, useContext } from 'react'
import type { Etapa, Usuario } from './acesso'

export interface Acesso {
  etapa: Etapa
  usuario: Usuario | null
  /** A sessão acabou sem a pessoa pedir para sair. */
  sessaoExpirada: boolean
  /** Falha ao sair ou ao conferir o acesso. */
  erro: string | null
  sair: () => Promise<void>
  conferirDeNovo: () => Promise<void>
}

export const ContextoDeAcesso = createContext<Acesso | null>(null)

export function useAcesso(): Acesso {
  const acesso = useContext(ContextoDeAcesso)
  if (!acesso) throw new Error('useAcesso precisa estar dentro de ProvedorDeAcesso')
  return acesso
}

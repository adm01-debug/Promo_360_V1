import { createContext, useContext } from 'react'
import type * as DadosDeExemplo from './dadosDeExemplo'

/** O módulo de valores de exemplo, carregado sob demanda. */
export type Exemplo = typeof DadosDeExemplo

export interface EstadoDoExemplo {
  /** A pessoa pode ver a chave (perfil master). */
  permitido: boolean
  /** A chave está ligada e a pessoa pode usá-la: a faixa de aviso aparece. */
  ligado: boolean
  /** Valores de exemplo; `null` enquanto desligado ou enquanto o módulo não chegou. */
  exemplo: Exemplo | null
}

export const SEM_EXEMPLO: EstadoDoExemplo = { permitido: false, ligado: false, exemplo: null }

export const ContextoDeExemplo = createContext<EstadoDoExemplo>(SEM_EXEMPLO)

export const useEstadoDoExemplo = (): EstadoDoExemplo => useContext(ContextoDeExemplo)

/** Valores de exemplo, ou `null` (o normal): fora do provedor e com a chave desligada nada é preenchido. */
export const useExemplo = (): Exemplo | null => useContext(ContextoDeExemplo).exemplo

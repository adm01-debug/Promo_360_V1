// Modo de exemplo: preenche os desenhos com valores de demonstração gerados na própria tela, para
// avaliar o desenho enquanto as fontes não chegam. Nunca vem do banco e nunca é número da empresa.
// O estado mora só na memória da página: desligado ao abrir e desligado de novo ao recarregar.
import { useSyncExternalStore } from 'react'

export const AVISO_DE_EXEMPLO = 'DADOS DE EXEMPLO — não são números da empresa'
export const ROTULO_DA_CHAVE = 'ver com dados de exemplo'
/** Forma curta, para o topo caber em uma linha a 1440 px. */
export const ROTULO_CURTO_DA_CHAVE = 'dados de exemplo'

let ligado = false
const ouvintes = new Set<() => void>()

function assinar(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

export const modoDeExemploLigado = (): boolean => ligado

export function definirModoDeExemplo(valor: boolean): void {
  if (ligado === valor) return
  ligado = valor
  ouvintes.forEach((ouvinte) => ouvinte())
}

/** O que a pessoa escolheu na chave. Quem decide se vale é o `ProvedorDeExemplo` (só o perfil master). */
export function useChaveDeExemplo(): boolean {
  return useSyncExternalStore(assinar, modoDeExemploLigado, () => false)
}

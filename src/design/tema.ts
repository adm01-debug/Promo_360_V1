export type Tema = 'claro' | 'escuro'

const CHAVE = 'promo360.tema'

/** Tema salvo vence; sem escolha salva, segue a preferência do computador. */
export function temaInicial(salvo: string | null, prefereEscuro: boolean): Tema {
  if (salvo === 'claro' || salvo === 'escuro') return salvo
  return prefereEscuro ? 'escuro' : 'claro'
}

export function lerTema(): Tema {
  let salvo: string | null = null
  try {
    salvo = localStorage.getItem(CHAVE)
  } catch {
    // armazenamento bloqueado pelo navegador: segue a preferência do computador
  }
  return temaInicial(salvo, window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false)
}

export function aplicarTema(tema: Tema): void {
  document.documentElement.dataset.tema = tema
  try {
    localStorage.setItem(CHAVE, tema)
  } catch {
    // sem armazenamento a troca vale só para esta sessão
  }
}

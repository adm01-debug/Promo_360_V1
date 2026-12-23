export type Tema = 'claro' | 'escuro'
/** Preferência "desempenho": 'desligado' tira o brilho, a sombra e as manchas do fundo. */
export type Vidro = 'ligado' | 'desligado'

const CHAVE = 'promo360.tema'
const CHAVE_DO_VIDRO = 'promo360.vidro'

const ouvintes = new Set<() => void>()
const avisar = () => ouvintes.forEach((ouvinte) => ouvinte())

/** Para os componentes que redesenham quando o tema ou a preferência de desempenho muda. */
export function assinarAparencia(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

function guardado(chave: string): string | null {
  try {
    return localStorage.getItem(chave)
  } catch {
    // armazenamento bloqueado pelo navegador: segue a preferência do computador
    return null
  }
}

function guardar(chave: string, valor: string): void {
  try {
    localStorage.setItem(chave, valor)
  } catch {
    // sem armazenamento a troca vale só para esta sessão
  }
}

/** Tema salvo vence; sem escolha salva, segue a preferência do computador. */
export function temaInicial(salvo: string | null, prefereEscuro: boolean): Tema {
  if (salvo === 'claro' || salvo === 'escuro') return salvo
  return prefereEscuro ? 'escuro' : 'claro'
}

export function lerTema(): Tema {
  return temaInicial(guardado(CHAVE), window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false)
}

/** Tema que está valendo na página agora. */
export function temaAtivo(): Tema {
  return document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro'
}

export function aplicarTema(tema: Tema): void {
  document.documentElement.dataset.tema = tema
  guardar(CHAVE, tema)
  avisar()
}

/** Só 'desligado' salvo desliga; qualquer outro valor mantém o desenho completo. */
export function vidroInicial(salvo: string | null): Vidro {
  return salvo === 'desligado' ? 'desligado' : 'ligado'
}

export function lerVidro(): Vidro {
  return vidroInicial(guardado(CHAVE_DO_VIDRO))
}

export function vidroAtivo(): Vidro {
  return document.documentElement.dataset.vidro === 'desligado' ? 'desligado' : 'ligado'
}

export function aplicarVidro(vidro: Vidro): void {
  document.documentElement.dataset.vidro = vidro
  guardar(CHAVE_DO_VIDRO, vidro)
  avisar()
}

const CHAVE = 'promo360.recarregou-em'
const INTERVALO_MS = 60_000

/**
 * Painel aberto enquanto uma versão nova é publicada: a aba pede um arquivo que já saiu do ar e a tela
 * quebraria. Recarrega uma vez; se falhar de novo em um minuto, o problema é outro e o erro aparece.
 */
export function recarregarQuandoSairVersaoNova(recarregar: () => void = () => window.location.reload()): void {
  window.addEventListener('vite:preloadError', (evento) => {
    try {
      if (Date.now() - Number(sessionStorage.getItem(CHAVE)) < INTERVALO_MS) return
      sessionStorage.setItem(CHAVE, String(Date.now()))
    } catch {
      return // sem armazenamento não dá para garantir que recarrega uma vez só
    }
    evento.preventDefault()
    recarregar()
  })
}

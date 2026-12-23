// Sem uso por um tempo, a tela sai sozinha. O tempo vem do parâmetro `sessao.inatividade_min`
// (ajustável na administração); este é o valor usado enquanto o parâmetro não foi lido.
export const INATIVIDADE_PADRAO_MIN = 30

const SINAIS_DE_USO = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const

/**
 * Chama `aoVencer` uma vez depois de `minutos` sem nenhum sinal de uso. Devolve a função que desliga.
 */
export function vigiarInatividade(minutos: number, aoVencer: () => void, alvo: Window = window): () => void {
  const prazo = Math.max(1, minutos) * 60_000
  let relogio: ReturnType<typeof setTimeout> | undefined
  let vencido = false

  const reiniciar = () => {
    if (vencido) return
    clearTimeout(relogio)
    relogio = setTimeout(() => {
      vencido = true
      aoVencer()
    }, prazo)
  }

  for (const sinal of SINAIS_DE_USO) alvo.addEventListener(sinal, reiniciar, { passive: true })
  reiniciar()

  return () => {
    clearTimeout(relogio)
    for (const sinal of SINAIS_DE_USO) alvo.removeEventListener(sinal, reiniciar)
  }
}

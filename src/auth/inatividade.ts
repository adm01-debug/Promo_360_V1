// Sem uso por um tempo, a tela sai sozinha. O tempo vem do parâmetro `sessao.inatividade_min`
// (ajustável na administração); este é o valor usado enquanto o parâmetro não foi lido.
// A hora do último uso fica no armazenamento local: vale para todas as abas da mesma sessão e
// continua valendo depois de fechar e reabrir.
export const INATIVIDADE_PADRAO_MIN = 30

const SINAIS_DE_USO = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const
const CHAVE = 'promo360.ultima-atividade'
// Rolagem dispara dezenas de sinais por segundo: basta gravar uma vez por segundo.
const INTERVALO_DE_GRAVACAO_MS = 1000

interface Marca {
  sessao: string
  quando: number
  minutos: number
  /** A saída desta parada já foi registrada (por esta ou por outra aba). */
  saida?: boolean
}

function lerMarca(sessao: string): Marca | null {
  try {
    const marca = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Marca | null
    return marca?.sessao === sessao ? marca : null
  } catch {
    return null
  }
}

function gravarMarca(marca: Marca): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(marca))
  } catch {
    // armazenamento bloqueado: a contagem segue só nesta aba
  }
}

/**
 * Identifica a entrada (não a pessoa): renovar o token mantém o mesmo valor, entrar de novo muda.
 * Assim a parada de uma sessão antiga não derruba quem acabou de entrar.
 */
export function identificarSessao(sessao: {
  access_token?: string
  user: { id: string; last_sign_in_at?: string }
}): string {
  try {
    const carga = sessao.access_token?.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/')
    const id = (JSON.parse(atob(carga ?? '')) as { session_id?: unknown }).session_id
    if (typeof id === 'string') return id
  } catch {
    // token ilegível: usa a hora da entrada
  }
  return `${sessao.user.id}:${sessao.user.last_sign_in_at ?? ''}`
}

/** A sessão ficou parada além do prazo (mesmo com a aba fechada)? */
export function paradaAlemDoPrazo(sessao: string): boolean {
  const marca = lerMarca(sessao)
  return marca !== null && Date.now() - marca.quando >= marca.minutos * 60_000
}

/** Verdadeiro só para a primeira aba que perceber a parada: a saída é registrada uma vez. */
export function anotarSaida(sessao: string): boolean {
  const marca = lerMarca(sessao)
  if (!marca) return true
  if (marca.saida) return false
  gravarMarca({ ...marca, saida: true })
  return true
}

/**
 * Chama `aoVencer` uma vez depois de `minutos` sem nenhum sinal de uso em nenhuma aba da `sessao`.
 * Devolve a função que desliga.
 */
export function vigiarInatividade(
  minutos: number,
  aoVencer: () => void,
  alvo: Window = window,
  sessao = '',
): () => void {
  const duracao = Math.max(1, minutos)
  const prazo = duracao * 60_000
  let ultima = lerMarca(sessao)?.quando ?? Date.now()
  let gravada = 0
  let relogio: ReturnType<typeof setTimeout> | undefined
  let vencido = false

  const parado = () => Date.now() - Math.max(ultima, lerMarca(sessao)?.quando ?? 0)

  const vencer = () => {
    vencido = true
    clearTimeout(relogio)
    aoVencer()
  }

  // Ao disparar, confere de novo: outra aba pode ter sido usada nesse meio-tempo.
  const agendar = () => {
    const falta = prazo - parado()
    if (falta <= 0) vencer()
    else relogio = setTimeout(agendar, falta)
  }

  const usar = () => {
    if (vencido) return
    // Computador que dormiu: o primeiro toque depois do prazo não renova a sessão.
    if (parado() >= prazo) return vencer()
    ultima = Date.now()
    if (ultima - gravada < INTERVALO_DE_GRAVACAO_MS) return
    gravada = ultima
    gravarMarca({ sessao, quando: ultima, minutos: duracao })
  }

  for (const sinal of SINAIS_DE_USO) alvo.addEventListener(sinal, usar, { passive: true })
  if (parado() < prazo) gravarMarca({ sessao, quando: ultima, minutos: duracao })
  agendar()

  return () => {
    clearTimeout(relogio)
    for (const sinal of SINAIS_DE_USO) alvo.removeEventListener(sinal, usar)
  }
}

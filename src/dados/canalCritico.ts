// O canal em tempo real do alerta crítico. Ele não traz dado: só avisa que um crítico ficou ativo
// (identificador e painel, `alerta.sinal_critico`). Quem escuta são só `useAlertas` e `useAtencao`,
// que refazem a consulta em `api`. Se o canal cair, nada quebra: a releitura de 60 s continua.
import { supabase } from './cliente'

type Ouvinte = (painel: number | null) => void

const ouvintes = new Set<Ouvinte>()
let desligar: (() => void) | null = null

/** O mínimo do cliente que o canal usa: permite o teste sem rede. */
export interface ClienteDoCanal {
  channel(nome: string): {
    on(tipo: 'postgres_changes', filtro: { event: 'INSERT'; schema: string; table: string }, aoReceber: (carga: { new?: unknown }) => void): unknown
    subscribe(aoMudar?: (estado: string) => void): unknown
  }
  removeChannel(canal: never): unknown
}

/** Avisa quem está escutando. Exportada para o teste e para o canal. */
export function sinalizarCritico(painel: number | null): void {
  for (const ouvinte of [...ouvintes]) ouvinte(painel)
}

/** Abre o canal. Devolve como fechar. Falha ao abrir não propaga: a tela segue na releitura de 60 s. */
export function abrirCanalCritico(cliente: ClienteDoCanal | null = supabase as unknown as ClienteDoCanal | null): () => void {
  if (!cliente) return () => {}
  try {
    const canal = cliente.channel('alerta-critico')
    canal.on('postgres_changes', { event: 'INSERT', schema: 'alerta', table: 'sinal_critico' }, (carga) => {
      const novo = carga.new as { painel?: unknown } | undefined
      sinalizarCritico(typeof novo?.painel === 'number' ? novo.painel : null)
    })
    canal.subscribe()
    return () => {
      try {
        void cliente.removeChannel(canal as never)
      } catch {
        // canal já fechado
      }
    }
  } catch {
    return () => {}
  }
}

/**
 * Escuta o sinal do crítico. O canal abre com o primeiro ouvinte e fecha com o último.
 * Devolve como parar de escutar.
 */
export function aoSinalCritico(ouvinte: Ouvinte, abrir: () => () => void = abrirCanalCritico): () => void {
  ouvintes.add(ouvinte)
  if (ouvintes.size === 1) desligar = abrir()
  return () => {
    ouvintes.delete(ouvinte)
    if (ouvintes.size === 0 && desligar) {
      desligar()
      desligar = null
    }
  }
}

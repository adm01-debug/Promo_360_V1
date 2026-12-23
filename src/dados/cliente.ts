import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './banco.tipos'

// Só a pasta src/dados/ fala com o supabase-js (regra no eslint.config.js). Quem precisa de um
// tipo dele importa daqui.
export type { Session } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const chavePublica = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

let aoPerderSessao: (() => void) | null = null

/** Quem cuida da sessão (ProvedorDeAcesso) diz o que fazer quando o banco responde "sem sessão". */
export function definirAoPerderSessao(aviso: (() => void) | null): void {
  aoPerderSessao = aviso
}

function enderecoDe(entrada: Parameters<typeof fetch>[0]): string {
  if (typeof entrada === 'string') return entrada
  return entrada instanceof URL ? entrada.href : entrada.url
}

/** Resposta 401 da API de dados = a sessão não vale mais: avisa quem cuida da sessão. */
export function comAvisoDeSessaoPerdida(buscar: typeof fetch): typeof fetch {
  return async (entrada, opcoes) => {
    const resposta = await buscar(entrada, opcoes)
    if (resposta.status === 401 && enderecoDe(entrada).includes('/rest/v1/')) aoPerderSessao?.()
    return resposta
  }
}

/**
 * A tela só enxerga o esquema `api` (os demais não são expostos; ver docs/banco/CONVENCOES.md).
 * Nulo quando o ambiente não foi configurado; a tela mostra o aviso em vez de quebrar.
 */
export const supabase: SupabaseClient<Database, 'api'> | null =
  url && chavePublica
    ? createClient<Database, 'api'>(url, chavePublica, {
        db: { schema: 'api' },
        global: { fetch: comAvisoDeSessaoPerdida((entrada, opcoes) => fetch(entrada, opcoes)) },
      })
    : null

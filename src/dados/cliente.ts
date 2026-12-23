import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Só a pasta src/dados/ fala com o supabase-js (regra no eslint.config.js). Quem precisa de um
// tipo dele importa daqui.
export type { Session } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const chavePublica = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** Nulo quando o ambiente não foi configurado; a tela mostra o aviso em vez de quebrar. */
export const supabase: SupabaseClient | null =
  url && chavePublica ? createClient(url, chavePublica) : null

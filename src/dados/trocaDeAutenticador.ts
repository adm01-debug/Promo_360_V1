import { supabase } from './cliente'

/**
 * Registra o pedido de troca do autenticador (`api.pedir_troca_autenticador`). É a única chamada
 * que funciona só com a senha. Não devolve dado algum.
 */
export async function pedirTrocaDoAutenticador(): Promise<void> {
  if (!supabase) throw new Error('ambiente não configurado')
  const { error } = await supabase.rpc('pedir_troca_autenticador')
  if (error) throw new Error(`pedido de troca não registrado (${error.code})`)
}

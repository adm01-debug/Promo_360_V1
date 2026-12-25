import { supabase } from './cliente'

/** Lê um parâmetro numérico visível na tela (`api.parametros`). Nulo se não existir, não for número ou a leitura falhar. */
export async function lerParametroNumerico(chave: string): Promise<number | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from('parametros').select('valor').eq('chave', chave).maybeSingle()
  if (error || !data) return null
  return typeof data.valor === 'number' ? data.valor : null
}

/** O mesmo para um parâmetro de texto. */
export async function lerParametroDeTexto(chave: string): Promise<string | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from('parametros').select('valor').eq('chave', chave).maybeSingle()
  if (error || !data) return null
  return typeof data.valor === 'string' ? data.valor : null
}

import { supabase } from './cliente'

export type TipoDeAcesso = 'entrada' | 'saida' | 'painel_aberto' | 'ficha_aberta' | 'administracao_aberta' | 'negado'

/**
 * Grava no registro de acesso o que a sessão abriu ou teve negado (`api.registrar_acesso`).
 * O usuário é sempre o da sessão. Falha no registro não fecha a tela, mas fica no console.
 */
export async function registrarAcesso(tipo: TipoDeAcesso, painel?: number, alvoPessoaId?: string): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.rpc('registrar_acesso', { p_tipo: tipo, p_painel: painel, p_alvo: alvoPessoaId })
  if (error) console.error(`registro de acesso (${tipo}) não gravado: ${error.code}`)
}

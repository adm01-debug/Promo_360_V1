/** Rota para onde o link do convite e o da recuperação de senha trazem a pessoa. */
export const ROTA_DE_DEFINIR_SENHA = '/entrar/definir-senha'

const TIPOS_ACEITOS = ['invite', 'recovery'] as const
export type TipoDeLink = (typeof TIPOS_ACEITOS)[number]

/**
 * Como a pessoa chegou, lido do endereço. Não guarda token, código nem o endereço: só a forma.
 *  - `sessao`: `#access_token=...&type=...` (o cliente do Supabase consome e apaga o trecho);
 *  - `token`: `?token_hash=...&type=...` (esta tela confere com `verifyOtp`);
 *  - `codigo`: `?code=...` (fluxo PKCE);
 *  - `erro`: o servidor devolveu o link como vencido, usado ou recusado.
 */
export type Chegada =
  | { forma: 'sem_link' }
  | { forma: 'erro' }
  | { forma: 'sessao'; tipo: TipoDeLink | null }
  | { forma: 'token'; tipo: TipoDeLink | null }
  | { forma: 'codigo' }

/** Junta o que vem depois de `?` e depois de `#`; em repetição vale o `#`, como no cliente do Supabase. */
export function parametrosDoEndereco(endereco: string): URLSearchParams {
  const url = new URL(endereco)
  const parametros = new URLSearchParams(url.search)
  new URLSearchParams(url.hash.replace(/^#/, '')).forEach((valor, nome) => parametros.set(nome, valor))
  return parametros
}

function tipoAceito(tipo: string | null): TipoDeLink | null {
  return TIPOS_ACEITOS.find((aceito) => aceito === tipo) ?? null
}

export function lerChegada(endereco: string): Chegada {
  const parametros = parametrosDoEndereco(endereco)
  if (parametros.has('error') || parametros.has('error_code') || parametros.has('error_description')) {
    return { forma: 'erro' }
  }
  const tipo = tipoAceito(parametros.get('type'))
  if (parametros.has('access_token')) return { forma: 'sessao', tipo }
  if (parametros.has('token_hash')) return { forma: 'token', tipo }
  if (parametros.has('code')) return { forma: 'codigo' }
  return { forma: 'sem_link' }
}

/** Tira do endereço (e do histórico desta aba) tudo o que veio no link. */
export function limparEndereco(): void {
  window.history.replaceState(window.history.state, '', window.location.pathname)
}

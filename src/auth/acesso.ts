import type { Permissoes } from './permissoes'

export type Etapa =
  | 'carregando'
  | 'sem_sessao'
  | 'cadastrar_fator'
  | 'confirmar_fator'
  | 'autenticado'
  | 'falha'

export interface Usuario {
  id: string
  email: string
  /** O que o dono liberou (lido do banco). O ProvedorDeAcesso sempre preenche. */
  permissoes?: Permissoes
}

export interface NivelDeConfirmacao {
  atual: string | null
  proximo: string | null
}

/**
 * Todo usuário entra com confirmação em duas etapas (Q14): só a sessão com a segunda etapa
 * feita (aal2) abre o painel. Quem ainda não tem o autenticador cadastrado é levado ao cadastro.
 */
export function etapaDeAcesso(temSessao: boolean, nivel: NivelDeConfirmacao | null): Etapa {
  if (!temSessao) return 'sem_sessao'
  if (!nivel) return 'carregando'
  if (nivel.atual === 'aal2') return 'autenticado'
  if (nivel.proximo === 'aal2') return 'confirmar_fator'
  return 'cadastrar_fator'
}

interface ErroDeAcesso {
  code?: string
  status?: number
  name?: string
}

/** Mensagem para a pessoa, sem repassar o texto técnico do servidor. */
export function mensagemDeErroDeAcesso(erro: ErroDeAcesso): string {
  if (erro.code === 'invalid_credentials') return 'E-mail ou senha incorretos.'
  if (erro.code === 'email_not_confirmed') {
    return 'Este e-mail ainda não foi confirmado. Procure o Departamento Pessoal.'
  }
  if (erro.code === 'user_banned') return 'Este acesso está bloqueado. Procure o Departamento Pessoal.'
  if (erro.code === 'mfa_verification_failed') return 'Código incorreto ou vencido. Tente o código atual.'
  if (erro.status === 429 || erro.code?.includes('rate_limit')) {
    return 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.'
  }
  if (erro.name === 'AuthRetryableFetchError' || erro.status === 0) {
    return 'Sem conexão com o servidor de acesso. Confira a internet e tente de novo.'
  }
  return 'Não foi possível concluir agora. Tente de novo em instantes.'
}

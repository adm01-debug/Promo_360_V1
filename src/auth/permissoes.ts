import type { Usuario } from './acesso'
import type { PainelDoCatalogo } from '../paineis/fichas'

// O que cada usuário vê vem do banco (`api.minhas_permissoes()`), que o dono ajusta na administração.
// Estas funções só decidem o que a tela mostra; quem decide de verdade é a RLS do banco.

export type Perfil = 'master' | 'dev' | 'leitor'

export interface Permissoes {
  perfil: Perfil | null
  paineis: readonly number[]
  dadosSensiveis: readonly string[]
  podeAdministrar: boolean
  ativo: boolean
}

/** Nada liberado. É o valor enquanto a leitura não termina e quando ela falha: tudo fechado. */
export const SEM_PERMISSOES: Permissoes = {
  perfil: null,
  paineis: [],
  dadosSensiveis: [],
  podeAdministrar: false,
  ativo: true,
}

export interface EstadoDasPermissoes {
  situacao: 'carregando' | 'pronto' | 'erro'
  permissoes: Permissoes
}

type Alvo = Permissoes | Usuario | null | undefined

/**
 * Aceita as permissões ou o usuário do contexto de acesso (que as carrega em `usuario.permissoes`).
 * Sem usuário, ou usuário sem permissões lidas, nada está liberado.
 */
function permissoesDe(alvo: Alvo): Permissoes {
  if (!alvo) return SEM_PERMISSOES
  if ('paineis' in alvo) return alvo
  return alvo.permissoes ?? SEM_PERMISSOES
}

export function podeVerPainel(alvo: Alvo, painel: number | PainelDoCatalogo): boolean {
  const permissoes = permissoesDe(alvo)
  const numero = typeof painel === 'number' ? painel : painel.n
  return permissoes.ativo && permissoes.paineis.includes(numero)
}

export function podeAdministrar(alvo: Alvo): boolean {
  const permissoes = permissoesDe(alvo)
  return permissoes.ativo && permissoes.podeAdministrar
}

export function podeVerDadoSensivel(alvo: Alvo, tipo: string): boolean {
  const permissoes = permissoesDe(alvo)
  return permissoes.ativo && permissoes.dadosSensiveis.includes(tipo)
}

/** Perfil desenvolvedor: é quem vê o catálogo interno de componentes (`/dev/componentes`). */
export function ehDev(alvo: Alvo): boolean {
  const permissoes = permissoesDe(alvo)
  return permissoes.ativo && permissoes.perfil === 'dev'
}

/** Nome antigo de `podeAdministrar` (administração: só o dono e o desenvolvedor, Q50). */
export function ehMaster(usuario: Usuario | null): boolean {
  return podeAdministrar(usuario)
}

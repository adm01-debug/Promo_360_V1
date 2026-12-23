import type { Usuario } from './acesso'
import type { PainelDoCatalogo } from '../paineis/fichas'

// PENDÊNCIA (única, registrada no AGENTS.md): o banco ainda não tem tabela de perfis e permissões.
// Hoje todo usuário autenticado com as duas etapas vê todos os painéis e a administração.
// Quando a tabela existir (migration em PR, com liberação do dono), só este arquivo muda:
// - podeVerPainel: o dono define o que cada usuário vê (Q8, Q14, Q52); Rentabilidade só para o
//   dono e o Coordenador Comercial (Q53).
// - ehMaster: administração só para o dono e o desenvolvedor (Q50).
// A regra de verdade precisa valer também no banco (RLS); esta função só decide o que a tela mostra.

export function podeVerPainel(usuario: Usuario | null, painel: PainelDoCatalogo): boolean {
  void painel
  return usuario !== null
}

export function ehMaster(usuario: Usuario | null): boolean {
  return usuario !== null
}

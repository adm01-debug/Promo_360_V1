// Só para testes: leituras de permissão prontas, para montar o contexto de acesso com permissões explícitas.
import { PAINEIS } from '../../paineis/fichas'
import type { EstadoDasPermissoes, Permissoes } from '../permissoes'

export const DONO_DE_TESTE: Permissoes = {
  perfil: 'master',
  paineis: PAINEIS.map((painel) => painel.n),
  dadosSensiveis: ['margem'],
  podeAdministrar: true,
  ativo: true,
}

export const TUDO_LIBERADO: EstadoDasPermissoes = { situacao: 'pronto', permissoes: DONO_DE_TESTE }

export function leitorCom(...paineis: number[]): EstadoDasPermissoes {
  return {
    situacao: 'pronto',
    permissoes: { perfil: 'leitor', paineis, dadosSensiveis: [], podeAdministrar: false, ativo: true },
  }
}

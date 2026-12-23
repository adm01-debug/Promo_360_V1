// Os 13 painéis em cinco grupos, na ordem de PAINEIS (Q5: quatro painéis de operação).
import { PAINEIS, type PainelDoCatalogo } from '../paineis/fichas'

export interface GrupoDeNavegacao {
  id: string
  titulo: string
  /** Endereços dos painéis do grupo. */
  paineis: readonly string[]
}

export const GRUPOS_DE_NAVEGACAO: readonly GrupoDeNavegacao[] = [
  { id: 'visao-geral', titulo: 'Visão geral', paineis: ['visao-geral'] },
  { id: 'vendas-e-dinheiro', titulo: 'Vendas e dinheiro', paineis: ['comercial', 'rentabilidade', 'financeiro'] },
  { id: 'operacao', titulo: 'Operação', paineis: ['compras', 'estoque', 'gravacao', 'logistica'] },
  { id: 'pessoas-e-monitoramento', titulo: 'Pessoas e monitoramento', paineis: ['comunicacao', 'pessoas', 'sentinela', 'visao'] },
  { id: 'sistemas', titulo: 'Sistemas', paineis: ['sistemas'] },
]

export interface GrupoVisivel {
  grupo: GrupoDeNavegacao
  paineis: PainelDoCatalogo[]
}

/** Só os painéis liberados; grupo sem painel liberado some. */
export function gruposVisiveis(podeVer: (painel: PainelDoCatalogo) => boolean): GrupoVisivel[] {
  return GRUPOS_DE_NAVEGACAO.map((grupo) => ({
    grupo,
    paineis: PAINEIS.filter((painel) => grupo.paineis.includes(painel.slug) && podeVer(painel)),
  })).filter((visivel) => visivel.paineis.length > 0)
}

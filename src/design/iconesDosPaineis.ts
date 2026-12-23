// Um ícone por painel (pelo endereço) e um por grupo da navegação. O teste confere contra PAINEIS.
import type { NomeDoIcone } from './icones'

export const ICONE_DO_PAINEL: Readonly<Record<string, NomeDoIcone>> = {
  'visao-geral': 'visao-geral',
  comercial: 'comercial',
  rentabilidade: 'rentabilidade',
  financeiro: 'financeiro',
  compras: 'compras',
  estoque: 'estoque',
  gravacao: 'gravacao',
  logistica: 'logistica',
  comunicacao: 'comunicacao',
  pessoas: 'pessoas',
  sentinela: 'sentinela',
  visao: 'visao',
  sistemas: 'sistemas',
}

export const ICONE_DO_GRUPO: Readonly<Record<string, NomeDoIcone>> = {
  'visao-geral': 'visao-geral',
  'vendas-e-dinheiro': 'dinheiro',
  operacao: 'operacao',
  'pessoas-e-monitoramento': 'equipe',
  sistemas: 'servidor',
}

/** Ícone do painel; endereço desconhecido cai num ícone neutro, nunca em erro de tela. */
export const iconeDoPainel = (slug: string): NomeDoIcone => ICONE_DO_PAINEL[slug] ?? 'camadas'

// A ponte entre o que o motor devolve (src/dados/) e o que os componentes de design recebem.
// Vale só fora do modo de exemplo: valor real e valor de exemplo nunca se misturam.
import type { AlertaAberto } from '../dados/useAlertas'
import type { ItemPrecisaDeAtencao } from '../dados/useAtencao'
import type { NumeroDoPainel } from '../dados/useIndicadores'
import type { Meta } from '../design/CartaoNumero'
import type { DadosDaComparacao } from '../design/Comparacao'
import type { EstadoDoDado, Gravidade } from '../design/estado'
import type { Formato, Sentido } from '../design/formato'
import type { ItemDeAtencao } from '../design/ListaAtencao'
import type { Origem } from '../design/SeloOrigem'
import { PAINEIS } from './fichas'

const SENTIDO: Record<string, Sentido> = { maior_melhor: 'maior-melhor', menor_melhor: 'menor-melhor', neutro: 'neutro' }

/** Formato de tela para a unidade que o banco informa. `fator` leva horas a minutos (a `duracao` lê minutos). */
export function formatoDaUnidade(unidade: string | null): { formato: Formato; fator: number } {
  switch (unidade) {
    case 'BRL':
      return { formato: 'moeda', fator: 1 }
    case '%':
      return { formato: 'percentual', fator: 1 }
    case 'min':
      return { formato: 'duracao', fator: 1 }
    case 'h':
      return { formato: 'duracao', fator: 60 }
    case 'dias_uteis':
      return { formato: 'dias-uteis', fator: 1 }
    default:
      return { formato: 'inteiro', fator: 1 }
  }
}

export interface NumeroNaTela {
  valor: number | null
  formato: Formato
  estado: EstadoDoDado
  origem?: Origem
  comparacao?: DadosDaComparacao
  meta: Meta
}

/**
 * Um número do motor pronto para o cartão ou para a linha da tabela. Sem valor, o estado diz por quê
 * ("sem dado", "aguardando implantação", "sem permissão"): nunca zero.
 */
export function numeroNaTela(numero: NumeroDoPainel): NumeroNaTela {
  const { formato, fator } = formatoDaUnidade(numero.unidade)
  if (numero.valor === null) {
    const estado: EstadoDoDado = numero.estado === 'sem_permissao' ? 'sem-permissao' : numero.estado === 'aguardando_implantacao' ? 'aguardando-implantacao' : 'sem-dado'
    return { valor: null, formato, estado, meta: 'sua-meta' }
  }
  const c = numero.comparacao
  const m = numero.meta
  return {
    valor: numero.valor * fator,
    formato,
    estado: 'ok',
    origem: { fonte: numero.fonte, atualizadoEm: numero.geradoEm, referenciaAbrir: numero.referenciaAbrir },
    comparacao:
      c && c.estado === 'comparado' && c.variacaoPct !== null && numero.sentido
        ? { valor: c.variacaoPct, rotulo: 'contra o período anterior', sentido: SENTIDO[numero.sentido] ?? 'neutro' }
        : undefined,
    meta: m && m.estado === 'com_meta' && m.alvo !== null ? { alvo: m.alvo * fator, atingido: m.percentualDaMeta } : 'sua-meta',
  }
}

/** Índice por código do catálogo (`Pnn.E.yy`, `Pnn.Fx.Iyy`). */
export function porCodigo(numeros: readonly NumeroDoPainel[]): ReadonlyMap<string, NumeroDoPainel> {
  return new Map(numeros.map((n) => [n.codigo, n]))
}

const GRAVIDADE: Record<ItemPrecisaDeAtencao['gravidade'], Gravidade> = { critico: 'critica', resumo: 'atencao' }

/** Itens de `api.atencao()` no formato da `ListaAtencao`: um por causa, com a área de onde veio. */
export function itensDeAtencao(itens: readonly ItemPrecisaDeAtencao[]): ItemDeAtencao[] {
  return itens.map((item) => ({
    id: String(item.id),
    causa: String(item.id),
    titulo: item.titulo,
    detalhe: item.quantidade > 1 ? `${item.quantidade} ocorrências da mesma causa` : '',
    area: PAINEIS.find((painel) => painel.n === item.painel)?.nome ?? `Painel ${item.painel}`,
    gravidade: GRAVIDADE[item.gravidade],
    desde: item.desde,
    referenciaAbrir: item.referenciaAbrir,
  }))
}

/** Quantos alertas do painel estão ativos agora (os em silêncio ficam fora: ainda não avisam ninguém). */
export function alertasAtivos(alertas: readonly AlertaAberto[]): number {
  return alertas.filter((alerta) => !alerta.emSilencio).length
}

export const alertasAtivosAgora = (n: number) => (n === 1 ? '1 alerta ativo agora' : `${n} alertas ativos agora`)

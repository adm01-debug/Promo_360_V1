// A ponte entre o que o motor devolve (src/dados/) e o que os componentes de design recebem.
// Vale só fora do modo de exemplo: valor real e valor de exemplo nunca se misturam.
import type { EnderecoDaFonte } from '../dados/useEnderecos'
import type { AlertaAberto } from '../dados/useAlertas'
import type { ItemPrecisaDeAtencao } from '../dados/useAtencao'
import type { SituacaoDaLeitura } from '../dados/leituraDoMotor'
import type { EstadoDoNumero, NumeroDoPainel } from '../dados/useIndicadores'
import { PERIODOS, rotuloDe, TODAS_AS_EMPRESAS, valeNoPainel, type Recorte } from '../dados/useRecorte'
import { NOME_DO_FILTRO } from '../casca/textosDosFiltros'
import type { Meta } from '../design/CartaoNumero'
import type { DadosDaComparacao } from '../design/Comparacao'
import type { EstadoDoDado, Gravidade } from '../design/estado'
import type { Formato, Sentido } from '../design/formato'
import { LIMITE_DO_DADO_EM_MINUTOS } from '../design/frescor'
import type { ItemDeAtencao } from '../design/ListaAtencao'
import type { Origem } from '../design/SeloOrigem'
import { TODAS_AS_EMPRESAS_ROTULO } from '../design/textosDeEstado'
import { PAINEIS } from './fichas'

const SENTIDO: Record<string, Sentido> = { maior_melhor: 'maior-melhor', menor_melhor: 'menor-melhor', neutro: 'neutro' }

/** Formato de tela para a unidade que o banco informa. `fator` leva horas a minutos (a `duracao` lê minutos). */
export function formatoDaUnidade(unidade: string | null): { formato: Formato; fator: number } {
  switch (unidade) {
    case 'BRL':
    case 'R$':
      return { formato: 'moeda', fator: 1 }
    case '%':
    case 'pct':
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

export interface ContextoDaLeitura {
  /** O período escolhido já fechou (mês anterior): o valor dele não envelhece. A foto de "agora" envelhece sempre. */
  periodoEncerrado?: boolean
  /** A releitura falhou: hora da última que deu certo. */
  semAtualizacaoDesde?: Date | null
}

/**
 * Um número do motor pronto para o cartão ou para a linha da tabela. Sem valor, o estado diz por quê
 * ("sem dado", "aguardando implantação", "sem permissão"): nunca zero.
 */
export function numeroNaTela(numero: NumeroDoPainel, leitura: ContextoDaLeitura = {}): NumeroNaTela {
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
    origem: {
      fonte: numero.fonte,
      atualizadoEm: numero.geradoEm,
      referenciaAbrir: numero.referenciaAbrir,
      // Banco que informa a validade manda: os 15 minutos valem só para o que não a informa.
      limiteEmMinutos:
        numero.validoAte !== undefined || (leitura.periodoEncerrado && numero.periodoTipo !== 'agora') ? undefined : LIMITE_DO_DADO_EM_MINUTOS,
      semAtualizacaoDesde: leitura.semAtualizacaoDesde,
      validoAte: numero.validoAte,
      fonteComProblema: numero.fonteEstado === 'muda' || numero.fonteEstado === 'com_erro',
    },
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
export function itensDeAtencao(itens: readonly ItemPrecisaDeAtencao[], enderecos: readonly EnderecoDaFonte[] = []): ItemDeAtencao[] {
  return itens.map((item) => ({
    id: String(item.id),
    causa: String(item.id),
    titulo: item.titulo,
    detalhe: item.quantidade > 1 ? `${item.quantidade} ocorrências da mesma causa` : '',
    area: PAINEIS.find((painel) => painel.n === item.painel)?.nome ?? `Painel ${item.painel}`,
    gravidade: GRAVIDADE[item.gravidade],
    desde: item.desde,
    referenciaAbrir: item.referenciaAbrir,
    delegarEm: enderecos.find((e) => e.fonte === item.fonte)?.tarefas ?? null,
  }))
}

/** Quantos alertas do painel estão ativos agora (os em silêncio ficam fora: ainda não avisam ninguém). */
export function alertasAtivos(alertas: readonly AlertaAberto[]): number {
  return alertas.filter((alerta) => !alerta.emSilencio).length
}

export const alertasAtivosAgora = (n: number) => (n === 1 ? '1 alerta ativo agora' : `${n} alertas ativos agora`)

/**
 * O que um número sem leitura mostra: enquanto carrega, quando falha e quando o banco recusa, isso;
 * senão, o estado do painel. Sem ambiente de banco não há leitura: vale o painel.
 */
export function estadoSemNumero(situacao: SituacaoDaLeitura, doPainel: EstadoDoDado, temBanco: boolean): EstadoDoDado {
  if (!temBanco) return doPainel
  if (situacao === 'carregando' || situacao === 'erro') return situacao
  return situacao === 'sem_permissao' ? 'sem-permissao' : doPainel
}

/**
 * A mesma conversao para quem vem das portas de numero (`EstadoDoNumero`, com underline):
 * `com_dado` vale o painel; o resto cai em `estadoSemNumero`, que fala a lingua do design.
 */
export function estadoDoNumero(estado: EstadoDoNumero, doPainel: EstadoDoDado, temBanco: boolean): EstadoDoDado {
  return estado === 'com_dado' ? doPainel : estadoSemNumero(estado, doPainel, temBanco)
}

/** O recorte em uma linha, para o cabeçalho e a gaveta: nunca dizer "todas" quando há filtro. */
export function descricaoDoRecorte(recorte: Recorte, painel: number): string {
  const empresa = !valeNoPainel('empresa', painel) || recorte.empresa === TODAS_AS_EMPRESAS ? TODAS_AS_EMPRESAS_ROTULO : 'Só a empresa escolhida'
  const filtros = [
    ...(recorte.setor ? [NOME_DO_FILTRO.setor] : []),
    ...(recorte.pessoa ? [NOME_DO_FILTRO.pessoa] : []),
    ...Object.keys(recorte.filtros ?? {}).map((f) => NOME_DO_FILTRO[f as keyof typeof NOME_DO_FILTRO]),
  ]
  return [empresa, rotuloDe(PERIODOS, recorte.periodo), ...(filtros.length ? [`filtrado por ${filtros.join(', ').toLowerCase()}`] : [])].join(' · ')
}

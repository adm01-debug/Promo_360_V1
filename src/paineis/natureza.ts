// A ficha não diz a unidade nem o tipo de gráfico de cada número. Enquanto o catálogo de indicadores
// (F4) não trouxer isso, a tela deduz pelo texto do próprio indicador: é só para escolher a silhueta
// do lugar reservado e o formato do valor no modo de exemplo. Não decide nada de negócio.
import type { TipoDeSilhueta } from '../design/Silhueta'
import type { Ficha } from './fichas'

export type Natureza = 'dinheiro' | 'percentual' | 'quantidade' | 'tempo'

const semAcento = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const PERCENTUAL = /%|percentual|convers|sobre a receita|sobre o faturamento|no prazo|na primeira vez|reprova|margem|cobertura|capacidade|explicado|desconto/
const TEMPO = /\btempo\b|\bdias\b|\bhoras\b|semana|\bidade\b/
const DINHEIRO = /valor|caixa|faturamento|custo|frete|a receber|a pagar|economia|ticket|imposto|perda|reais|realizado|vendas|folha|orcamento/
const CONTRA_UM_ALVO = /contra a meta|contra o orcamento|cobertura da meta|contra capacidade/
const PARTE_DE_UM_TODO = /\bx de y\b|no prazo|na primeira vez|convers|explicado|presenca/
const FILA = /aguardando|parad|fila|sem resposta|sem retorno|sem contato|em aberto|abert|pendente|atrasad|vencid/

function primeira<T>(textos: readonly string[], regras: readonly (readonly [RegExp, T])[], padrao: T): T {
  for (const texto of textos) {
    for (const [regra, resposta] of regras) if (regra.test(texto)) return resposta
  }
  return padrao
}

/** Dinheiro, percentual, tempo ou quantidade — pelo nome do número e, se ele não disser, pela definição. */
export function naturezaDoNumero(nome: string, definicao = ''): Natureza {
  return primeira<Natureza>(
    [semAcento(nome), semAcento(definicao)],
    [
      [PERCENTUAL, 'percentual'],
      [TEMPO, 'tempo'],
      [DINHEIRO, 'dinheiro'],
    ],
    'quantidade',
  )
}

/** A forma do gráfico que o número vai ter: medidor, anel, barra contra a meta, linha ou barras. */
export function silhuetaDoNumero(nome: string, definicao = ''): TipoDeSilhueta {
  const texto = semAcento(nome)
  if (/capacidade/.test(texto)) return 'medidor'
  if (CONTRA_UM_ALVO.test(texto)) return 'barra-meta'
  if (PARTE_DE_UM_TODO.test(texto)) return 'anel'
  const natureza = naturezaDoNumero(nome, definicao)
  if (natureza === 'percentual') return 'medidor'
  if (natureza === 'tempo') return 'linha'
  if (natureza === 'dinheiro') return /caixa|semana|previs/.test(texto) ? 'linha' : 'barras'
  return FILA.test(texto) ? 'linha' : 'barras'
}

/** "Fast (ordens, fila, máquinas)" → "Fast". */
export function nomeDaFonte(fonte: string): string {
  const corte = fonte.indexOf(' (')
  return (corte < 0 ? fonte : fonte.slice(0, corte)).trim()
}

/**
 * Sistema de onde os números do painel devem vir: a primeira fonte da ficha, que é o sistema principal
 * do painel. A ficha não diz a fonte de cada número; por isso a Visão geral, que junta todos os
 * sistemas, fica sem palpite (`null`).
 */
export function fontePrevista(ficha: Ficha): string | null {
  const principal = ficha.fontes[0]
  return ficha.n === 1 || !principal ? null : nomeDaFonte(principal) || null
}

/** Etapas da jornada do pedido, tiradas do indicador "Etapas da jornada" da ficha (nada escrito aqui). */
export function etapasDaJornada(ficha: Ficha): string[] {
  for (const familia of ficha.familias) {
    for (const indicador of familia.indicadores) {
      const corte = indicador.indexOf(' — ')
      if (corte < 0 || !/^etapas da jornada/.test(semAcento(indicador.slice(0, corte)))) continue
      return indicador
        .slice(corte + 3)
        .replace(/\.$/, '')
        .split(/,\s*|\s+e\s+/)
        .map((etapa) => etapa.trim())
        .filter(Boolean)
    }
  }
  return []
}

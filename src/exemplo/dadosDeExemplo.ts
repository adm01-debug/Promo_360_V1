// VALORES DE EXEMPLO — não são números da empresa.
// Gerados aqui, na tela, a partir do código do item (`P07.E.01`): o mesmo código dá sempre o mesmo
// desenho. Nada vem do banco e nenhum texto de ficha mora neste arquivo. Ele só é baixado quando o
// perfil master liga a chave "ver com dados de exemplo" (src/exemplo/ProvedorDeExemplo.tsx).
import type { DadosDaComparacao } from '../design/Comparacao'
import type { CorDoSemaforo, Gravidade } from '../design/estado'
import type { Formato, Sentido } from '../design/formato'
import type { Ponto } from '../design/graficos/geometria'

/** Natureza do número, deduzida pela tela a partir do texto do indicador (src/paineis/natureza.ts). */
export type Natureza = 'dinheiro' | 'percentual' | 'quantidade' | 'tempo'

function semente(texto: string): number {
  let h = 2166136261
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Sorteio repetível (mulberry32): mesma chave, mesma sequência. */
function sorteador(chave: string): () => number {
  let a = semente(chave)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const entre = (sorte: () => number, minimo: number, maximo: number) => minimo + sorte() * (maximo - minimo)
const arredondar = (valor: number, casas = 0) => Math.round(valor * 10 ** casas) / 10 ** casas

const MOMENTO_BASE = Date.UTC(2026, 0, 1)
const diaDe = (indice: number) => new Date(MOMENTO_BASE + indice * 86_400_000).toISOString().slice(0, 10)

/** Série com passeio suave e leve subida, do tamanho pedido. */
export function serieDeExemplo(chave: string, pontos: number, base = 100): Ponto[] {
  const sorte = sorteador(`serie:${chave}`)
  let atual = base * entre(sorte, 0.55, 0.8)
  const passo = (base * entre(sorte, 0.2, 0.5)) / Math.max(pontos, 1)
  return Array.from({ length: pontos }, (_, i) => {
    atual = Math.max(base * 0.2, atual + passo + (sorte() - 0.5) * base * 0.16)
    return { data: diaDe(i), valor: arredondar(atual, 1) }
  })
}

export interface NumeroDeExemplo {
  valor: number
  formato: Formato
  comparacao: DadosDaComparacao
  meta: { alvo: number; atingido: number }
  /** Parte preenchida do anel ou do medidor, de 0 a 1. */
  proporcao: number
  serie: Ponto[]
  origem: { fonte: string; atualizadoEm: string }
}

const FORMATO: Record<Natureza, Formato> = {
  dinheiro: 'moeda-curta',
  percentual: 'percentual',
  quantidade: 'inteiro',
  tempo: 'dias-uteis',
}

const SENTIDO: Record<Natureza, Sentido> = {
  dinheiro: 'maior-melhor',
  percentual: 'maior-melhor',
  quantidade: 'menor-melhor',
  tempo: 'menor-melhor',
}

export const FONTE_DE_EXEMPLO = 'exemplo'

/** Um número de demonstração para o cartão: valor, comparação, meta e série. */
export function numeroDeExemplo(codigo: string, natureza: Natureza): NumeroDeExemplo {
  const sorte = sorteador(codigo)
  const valor =
    natureza === 'dinheiro'
      ? arredondar(entre(sorte, 80_000, 1_900_000), -2)
      : natureza === 'percentual'
        ? arredondar(entre(sorte, 38, 96), 1)
        : natureza === 'tempo'
          ? arredondar(entre(sorte, 1, 9), 1)
          : Math.round(entre(sorte, 4, 180))
  const atingido = arredondar(entre(sorte, 52, 104))
  const alvo = natureza === 'percentual' ? arredondar(Math.min(99, valor / (atingido / 100)), 1) : arredondar(valor / (atingido / 100), natureza === 'dinheiro' ? -3 : 0)
  return {
    valor,
    formato: FORMATO[natureza],
    comparacao: { valor: arredondar(entre(sorte, -18, 22), 1), rotulo: 'contra o mês anterior', sentido: SENTIDO[natureza] },
    meta: { alvo: Math.max(alvo, 1), atingido },
    proporcao: natureza === 'percentual' ? valor / 100 : Math.min(1, atingido / 100),
    serie: serieDeExemplo(codigo, 12, valor),
    origem: { fonte: FONTE_DE_EXEMPLO, atualizadoEm: new Date(Date.now() - Math.round(entre(sorte, 2, 55)) * 60_000).toISOString() },
  }
}

const CORES: CorDoSemaforo[] = ['verde', 'verde', 'verde', 'amarelo', 'verde', 'amarelo', 'vermelho']

/** Cor de demonstração para a área (painel): maioria ok, algumas em atenção, poucas críticas. */
export function semaforoDeExemplo(chave: string): CorDoSemaforo {
  return CORES[Math.floor(sorteador(`semaforo:${chave}`)() * CORES.length)] ?? 'verde'
}

export interface ItemDeAtencaoDeExemplo {
  id: string
  causa: string
  titulo: string
  detalhe: string
  area: string
  gravidade: Gravidade
  desde: string
}

const GRAVIDADES: Gravidade[] = ['critica', 'atencao', 'atencao', 'informativa']

/** Itens de demonstração para "Precisa da sua atenção", um por área recebida. */
export function atencaoDeExemplo(areas: readonly string[]): ItemDeAtencaoDeExemplo[] {
  return areas.slice(0, 4).map((area, i) => ({
    id: `exemplo-${i + 1}`,
    causa: `exemplo-${i + 1}`,
    titulo: `Item de exemplo ${i + 1}`,
    detalhe: 'texto de demonstração, sem relação com a empresa',
    area,
    gravidade: GRAVIDADES[i % GRAVIDADES.length] ?? 'informativa',
    desde: new Date(Date.now() - (i + 1) * 47 * 60_000).toISOString(),
  }))
}

export interface BarraDoMesDeExemplo {
  faturado: number
  garantido: number
  previsto: number
  meta: number
}

/** Barra do mês de demonstração: faturado, já garantido, previsto e meta, em reais. */
export function barraDoMesDeExemplo(): BarraDoMesDeExemplo {
  const sorte = sorteador('barra-do-mes')
  const meta = arredondar(entre(sorte, 1_400_000, 2_200_000), -4)
  const faturado = arredondar(meta * entre(sorte, 0.42, 0.58), -3)
  const garantido = arredondar(meta * entre(sorte, 0.14, 0.2), -3)
  const previsto = arredondar(meta * entre(sorte, 0.12, 0.2), -3)
  return { faturado, garantido, previsto, meta }
}

export interface EtapaDeExemplo {
  quantidade: number
  /** Altura relativa da barra da etapa, de 0 a 1. */
  proporcao: number
  gargalo: boolean
}

/** Quantidade de demonstração em cada etapa da jornada; uma só é marcada como gargalo. */
export function jornadaDeExemplo(etapas: number): EtapaDeExemplo[] {
  const sorte = sorteador('jornada')
  const quantidades = Array.from({ length: etapas }, () => Math.round(entre(sorte, 3, 42)))
  const maior = Math.max(1, ...quantidades)
  const gargalo = quantidades.indexOf(maior)
  return quantidades.map((quantidade, i) => ({ quantidade, proporcao: quantidade / maior, gargalo: i === gargalo }))
}

/** Hora de demonstração da última atualização de uma fonte. */
export function atualizacaoDeExemplo(fonte: string): string {
  return new Date(Date.now() - Math.round(entre(sorteador(`fonte:${fonte}`), 3, 170)) * 60_000).toISOString()
}

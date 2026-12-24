// A ponte entre as linhas de fonte da ficha (texto) e a leitura de `api.saude_fontes`.
import type { SaudeDaFonte } from '../dados/useSaudeFontes'
import type { CorDoSemaforo } from '../design/estado'
import { haQuantoTempo } from '../design/formato'
import { LIMITE_SEM_CONFERENCIA_EM_MINUTOS } from '../design/frescor'
import {
  COLETA_PARADA,
  FONTE_COM_ERRO,
  FONTE_NAO_LIGADA_NA_LINHA,
  FONTE_SEM_CONFERENCIA,
  FONTE_SEM_DADO,
  FONTE_SEM_MOVIMENTO,
  FONTE_SEM_SINAL,
  ligadasNaLinha,
} from './textos'

/** Código em `ingestao.fonte` de cada sistema, pelo jeito como as fichas o escrevem. */
const SISTEMAS: readonly [string, RegExp][] = [
  ['fast', /\bFast\b/],
  ['dp', /Departamento Pessoal|\bDP\b/],
  ['champions', /Champions/],
  ['finance', /Finance/],
  ['supply', /Supply/],
  ['estoki', /Estoki/],
  ['loggi', /Loggi/],
  ['lalamove', /Lalamove/],
  ['design', /Promo Design/],
  ['gifts', /Gifts/],
  ['singu', /Singu/],
  ['zapp', /Zapp/],
  ['hello', /Hello/],
  ['fuxico', /Fuxico/],
  ['sentinela', /Sentinela/],
  ['visao', /Visão/],
  ['fatorx', /Fator X/],
  ['promo360', /Promo 360/],
]

/** Os sistemas que uma linha da ficha nomeia. Linha sem sistema (contador, faturas) volta vazia. */
export function codigosDaFonte(nome: string): string[] {
  return SISTEMAS.flatMap(([codigo, padrao]) => (padrao.test(nome) ? [codigo] : []))
}

export const estaLigada = (fonte: SaudeDaFonte) => fonte.estado !== 'aguardando_implantacao'

export interface SituacaoDaLinha {
  cor: CorDoSemaforo
  texto: string
}

/** O que a linha mostra. Verde só com todos os sistemas dela ligados, conferidos e sem falha. `null` = sem leitura. */
export function situacaoDaLinha(nome: string, fontes: readonly SaudeDaFonte[], agora: Date = new Date()): SituacaoDaLinha | null {
  const codigos = codigosDaFonte(nome)
  const lidas = fontes.filter((f) => codigos.includes(f.fonte))
  if (lidas.length === 0) return null
  const ligadas = lidas.filter(estaLigada)
  if (ligadas.length === 0) return { cor: 'cinza', texto: FONTE_NAO_LIGADA_NA_LINHA }
  const limite = agora.getTime() - LIMITE_SEM_CONFERENCIA_EM_MINUTOS * 60_000
  if (ligadas.some((f) => new Date(f.atualizadoEm).getTime() < limite)) return { cor: 'amarelo', texto: FONTE_SEM_CONFERENCIA }
  if (ligadas.some((f) => f.estado === 'com_erro')) return { cor: 'vermelho', texto: FONTE_COM_ERRO }
  if (ligadas.some((f) => f.estado === 'muda')) return { cor: 'vermelho', texto: FONTE_SEM_SINAL }
  if (ligadas.some((f) => f.rotinaParada)) return { cor: 'amarelo', texto: COLETA_PARADA }
  if (ligadas.length < codigos.length) return { cor: 'cinza', texto: ligadasNaLinha(ligadas.length, codigos.length) }
  if (ligadas.some((f) => f.estado === 'viva_sem_movimento')) return { cor: 'cinza', texto: FONTE_SEM_MOVIMENTO }
  const horas = ligadas.flatMap((f) => (f.ultimoDadoEm ? [f.ultimoDadoEm] : [])).sort((a, b) => Date.parse(a) - Date.parse(b))
  const maisAntiga = horas.length === ligadas.length ? horas[0] : undefined
  return maisAntiga ? { cor: 'verde', texto: haQuantoTempo(maisAntiga, agora) } : { cor: 'cinza', texto: FONTE_SEM_DADO }
}

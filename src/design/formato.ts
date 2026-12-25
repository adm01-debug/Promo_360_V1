// Um só jeito de escrever moeda, percentual, tempo e data em PT-BR.
// Todo formatador recebe `null` (ou valor inválido) e devolve SEM_DADO: ausência nunca vira zero.
import { SEM_DADO } from './textosDeEstado'

export const FUSO = 'America/Sao_Paulo'
const LOCAL = 'pt-BR'

type Numero = number | null | undefined
type Momento = Date | string | number | null | undefined

const ausente = (valor: Numero): valor is null | undefined => valor == null || !Number.isFinite(valor)

function comoData(momento: Momento): Date | null {
  if (momento == null) return null
  const data = momento instanceof Date ? momento : new Date(momento)
  return Number.isNaN(data.getTime()) ? null : data
}

const emReais = new Intl.NumberFormat(LOCAL, { style: 'currency', currency: 'BRL' })
const semCasas = new Intl.NumberFormat(LOCAL, { maximumFractionDigits: 0 })

const decimal = (casas: number) =>
  new Intl.NumberFormat(LOCAL, { minimumFractionDigits: casas, maximumFractionDigits: casas })

/** Um sinal de menos só (U+2212), do tamanho do "+", em todo número da tela. */
const MENOS = '\u2212'
const comMenos = (texto: string) => texto.replace('-', MENOS)

/** R$ 1.284.530,00 */
export function moeda(valor: Numero): string {
  return ausente(valor) ? SEM_DADO : comMenos(emReais.format(valor))
}

/** R$ 1,28 mi · R$ 12,5 mil · R$ 3,10 bi. Abaixo de mil, escreve por inteiro. */
export function moedaCurta(valor: Numero): string {
  if (ausente(valor)) return SEM_DADO
  const modulo = Math.abs(valor)
  const sinal = valor < 0 ? MENOS : ''
  if (modulo >= 1e9) return `${sinal}R$\u00a0${decimal(2).format(modulo / 1e9)}\u00a0bi`
  if (modulo >= 1e6) return `${sinal}R$\u00a0${decimal(2).format(modulo / 1e6)}\u00a0mi`
  if (modulo >= 1e3) return `${sinal}R$\u00a0${decimal(1).format(modulo / 1e3)}\u00a0mil`
  return comMenos(emReais.format(valor))
}

/** Valor já em pontos percentuais: 14.2 → "14,2%". O formatador não calcula percentual. */
export function percentual(valor: Numero, casas = 1): string {
  return ausente(valor) ? SEM_DADO : comMenos(`${decimal(casas).format(valor)}%`)
}

/** 12845 → "12.845" */
export function inteiro(valor: Numero): string {
  return ausente(valor) ? SEM_DADO : comMenos(semCasas.format(Math.round(valor)))
}

export type UnidadeDeDuracao = 'min' | 'h' | 'dias-uteis'

/**
 * Duração a partir de minutos ('min', padrão), horas ('h') ou dias úteis ('dias-uteis').
 * 45 → "45 min"; 200 → "3 h 20 min"; (2, 'h') → "2 h"; (3, 'dias-uteis') → "3 dias úteis".
 */
export function duracao(valor: Numero, unidade: UnidadeDeDuracao = 'min'): string {
  if (ausente(valor) || valor < 0) return SEM_DADO
  if (unidade === 'dias-uteis') {
    const dias = decimal(Number.isInteger(valor) ? 0 : 1).format(valor)
    return valor === 1 ? '1 dia útil' : `${dias} dias úteis`
  }
  const minutos = Math.round(unidade === 'h' ? valor * 60 : valor)
  if (minutos < 60) return `${minutos} min`
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return resto === 0 ? `${semCasas.format(horas)} h` : `${semCasas.format(horas)} h ${resto} min`
}

const diaEHora = new Intl.DateTimeFormat(LOCAL, {
  timeZone: FUSO,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** 23/12/2026 14:05, sempre no fuso de São Paulo. */
export function dataHora(momento: Momento): string {
  const data = comoData(momento)
  return data ? diaEHora.format(data).replace(', ', ' ') : SEM_DADO
}

const soHora = new Intl.DateTimeFormat(LOCAL, { timeZone: FUSO, hour: '2-digit', minute: '2-digit' })

/** 14:05, no fuso de São Paulo. */
export function hora(momento: Momento): string {
  const data = comoData(momento)
  return data ? soHora.format(data) : SEM_DADO
}

/** Hora cheia do eixo da linha do dia: 8 → "8 h". */
export const horaCheia = (h: number) => `${h} h`

/** "agora há pouco", "há 5 min", "há 3 h", "há 2 dias". Momento no futuro devolve a data por extenso. */
export function haQuantoTempo(momento: Momento, agora: Date = new Date()): string {
  const data = comoData(momento)
  if (!data) return SEM_DADO
  const minutos = Math.floor((agora.getTime() - data.getTime()) / 60_000)
  if (minutos < 0) return dataHora(data)
  if (minutos < 1) return 'agora há pouco'
  if (minutos < 60) return `há ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `há ${horas} h`
  const dias = Math.floor(horas / 24)
  return dias === 1 ? 'há 1 dia' : `há ${semCasas.format(dias)} dias`
}

/** Nome dos formatos que os componentes aceitam por propriedade. */
export type Formato = 'moeda' | 'moeda-curta' | 'percentual' | 'inteiro' | 'duracao' | 'dias-uteis'

export function formatar(valor: Numero, formato: Formato): string {
  switch (formato) {
    case 'moeda':
      return moeda(valor)
    case 'moeda-curta':
      return moedaCurta(valor)
    case 'percentual':
      return percentual(valor)
    case 'inteiro':
      return inteiro(valor)
    case 'duracao':
      return duracao(valor)
    case 'dias-uteis':
      return duracao(valor, 'dias-uteis')
  }
}

/** Sentido do indicador: diz se subir é bom, ruim ou indiferente. Vem do catálogo, não do sinal do número. */
export type Sentido = 'maior-melhor' | 'menor-melhor' | 'neutro'

const UNIDADES = ['mi', 'mil', 'bi', '%', 'min', 'h', 'dias úteis', 'dia útil']
const COM_UNIDADE = new RegExp(`^([-\u2212]?)(R\\$)?\\s?([\\d.,]+)\\s?(${UNIDADES.join('|')})?$`)

/** Separa "R$ 1,28 mi" em prefixo, número e unidade, para a unidade sair menor ao lado do número. */
export function partesDoValor(texto: string): { prefixo: string; numero: string; unidade: string } {
  const partes = COM_UNIDADE.exec(texto.replace(/\u00a0|\u202f/g, ' ').trim())
  if (!partes) return { prefixo: '', numero: texto, unidade: '' }
  return { prefixo: partes[2] ?? '', numero: `${partes[1] ?? ''}${partes[3] ?? ''}`, unidade: partes[4] ?? '' }
}

/** "+14,0%" / "-3,2%" / "0,0%": variação já calculada pelo banco, em pontos percentuais. */
export function variacao(valor: Numero, casas = 1): string {
  if (ausente(valor)) return SEM_DADO
  const sinal = valor > 0 ? '+' : valor < 0 ? MENOS : ''
  return `${sinal}${decimal(casas).format(Math.abs(valor))}%`
}

const soDia = new Intl.DateTimeFormat(LOCAL, { timeZone: FUSO, day: '2-digit', month: '2-digit', year: 'numeric' })

/** 23/12/2026. Data sem hora ("2026-12-23") é lida como dia de calendário, sem trocar de dia pelo fuso. */
export function dia(momento: Momento): string {
  if (typeof momento === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(momento)) {
    const [ano, mes, numero] = momento.split('-')
    return `${numero}/${mes}/${ano}`
  }
  const data = comoData(momento)
  return data ? soDia.format(data) : SEM_DADO
}

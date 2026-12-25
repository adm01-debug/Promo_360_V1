import { describe, expect, it } from 'vitest'
import {
  dataHora,
  duracao,
  formatar,
  haQuantoTempo,
  hora,
  inteiro,
  moeda,
  moedaCurta,
  percentual,
  type Formato,
} from './formato'
import { SEM_DADO } from './textosDeEstado'

/** O Intl usa espaço que não quebra linha; o teste compara com espaço comum. */
const limpo = (texto: string) => texto.replace(/\u00a0|\u202f/g, ' ')

describe('formato: null vira "sem dado", nunca zero', () => {
  it.each([
    ['moeda', moeda],
    ['moedaCurta', moedaCurta],
    ['percentual', percentual],
    ['inteiro', inteiro],
    ['duracao', duracao],
    ['dataHora', dataHora],
    ['hora', hora],
    ['haQuantoTempo', haQuantoTempo],
  ] as const)('%s(null) → "sem dado"', (_nome, funcao) => {
    expect(funcao(null)).toBe(SEM_DADO)
    expect(funcao(undefined)).toBe(SEM_DADO)
    expect(funcao(null)).toBe('sem dado')
  })

  it('valor inválido também é "sem dado"', () => {
    expect(moeda(Number.NaN)).toBe(SEM_DADO)
    expect(inteiro(Number.POSITIVE_INFINITY)).toBe(SEM_DADO)
    expect(duracao(-5)).toBe(SEM_DADO)
    expect(dataHora('não é data')).toBe(SEM_DADO)
    expect(haQuantoTempo('não é data')).toBe(SEM_DADO)
  })

  it('zero de verdade é escrito como zero', () => {
    expect(limpo(moeda(0))).toBe('R$ 0,00')
    expect(inteiro(0)).toBe('0')
    expect(percentual(0)).toBe('0,0%')
    expect(duracao(0)).toBe('0 min')
  })

  it('formatar() repassa a ausência em todo formato', () => {
    const formatos: Formato[] = ['moeda', 'moeda-curta', 'percentual', 'inteiro', 'duracao', 'dias-uteis']
    for (const formato of formatos) expect(formatar(null, formato)).toBe(SEM_DADO)
  })
})

describe('formato em PT-BR', () => {
  it('moeda e moeda curta', () => {
    expect(limpo(moeda(1284530))).toBe('R$ 1.284.530,00')
    expect(limpo(moedaCurta(1284530))).toBe('R$ 1,28 mi')
    expect(limpo(moedaCurta(12500))).toBe('R$ 12,5 mil')
    expect(limpo(moedaCurta(3_100_000_000))).toBe('R$ 3,10 bi')
    expect(limpo(moedaCurta(-2_500_000))).toBe('−R$ 2,50 mi')
    expect(limpo(moedaCurta(980))).toBe('R$ 980,00')
  })

  it('percentual (já em pontos percentuais) e inteiro', () => {
    expect(percentual(14.2)).toBe('14,2%')
    expect(percentual(14.26, 2)).toBe('14,26%')
    expect(inteiro(12845)).toBe('12.845')
  })

  it('duração em minutos, horas e dias úteis', () => {
    expect(duracao(45)).toBe('45 min')
    expect(duracao(200)).toBe('3 h 20 min')
    expect(duracao(2, 'h')).toBe('2 h')
    expect(duracao(1.5, 'h')).toBe('1 h 30 min')
    expect(duracao(1, 'dias-uteis')).toBe('1 dia útil')
    expect(duracao(3, 'dias-uteis')).toBe('3 dias úteis')
    expect(duracao(2.5, 'dias-uteis')).toBe('2,5 dias úteis')
  })

  it('data e hora no fuso de São Paulo, qualquer que seja o fuso da máquina', () => {
    // 17:05 UTC = 14:05 em São Paulo
    expect(dataHora('2026-12-23T17:05:00Z')).toBe('23/12/2026 14:05')
    expect(hora('2026-12-23T17:05:00Z')).toBe('14:05')
    // 01:30 UTC do dia 24 ainda é dia 23 em São Paulo
    expect(dataHora('2026-12-24T01:30:00Z')).toBe('23/12/2026 22:30')
  })

  it('há quanto tempo', () => {
    const agora = new Date('2026-12-23T17:00:00Z')
    expect(haQuantoTempo('2026-12-23T16:59:40Z', agora)).toBe('agora há pouco')
    expect(haQuantoTempo('2026-12-23T16:55:00Z', agora)).toBe('há 5 min')
    expect(haQuantoTempo('2026-12-23T14:00:00Z', agora)).toBe('há 3 h')
    expect(haQuantoTempo('2026-12-22T16:00:00Z', agora)).toBe('há 1 dia')
    expect(haQuantoTempo('2026-12-20T17:00:00Z', agora)).toBe('há 3 dias')
    expect(haQuantoTempo('2026-12-23T18:00:00Z', agora)).toBe('23/12/2026 15:00')
  })
})

// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { validarFicha, type Ficha } from './fichas'
import { etapasDaJornada, fontePrevista, naturezaDoNumero, nomeDaFonte, silhuetaDoNumero } from './natureza'

const TIPOS_DE_SILHUETA = ['barras', 'linha', 'anel', 'medidor', 'rosca', 'barra-meta']

const fichaDe = (n: number): Ficha =>
  validarFicha(JSON.parse(readFileSync(new URL(`../../docs/paineis/fichas/${String(n).padStart(2, '0')}.json`, import.meta.url), 'utf8')))

describe('natureza e silhueta do número', () => {
  it('deduz a natureza pelo nome', () => {
    expect(naturezaDoNumero('Margem do mês')).toBe('percentual')
    expect(naturezaDoNumero('Tempo do pedido fechado até a compra emitida')).toBe('tempo')
    expect(naturezaDoNumero('Frete do mês')).toBe('dinheiro')
    expect(naturezaDoNumero('Ordens em risco de atraso')).toBe('quantidade')
  })

  it('escolhe a forma do gráfico: medidor, anel, barra contra a meta, linha ou barras', () => {
    expect(silhuetaDoNumero('Vai caber? Carga contra capacidade dos próximos 5 dias úteis')).toBe('medidor')
    expect(silhuetaDoNumero('Aprovação na primeira vez no mês')).toBe('anel')
    expect(silhuetaDoNumero('Faturamento do mês contra a meta')).toBe('barra-meta')
    expect(silhuetaDoNumero('Ordens paradas aguardando arte ou material')).toBe('linha')
    expect(silhuetaDoNumero('Ordens em risco de atraso')).toBe('barras')
  })

  it('todo número de entrada das 13 fichas recebe uma forma conhecida, e os cinco primeiros não são todos iguais', () => {
    for (let n = 1; n <= 13; n++) {
      const formas = fichaDe(n).entrada.slice(0, 5).map((numero) => silhuetaDoNumero(numero.nome))
      for (const forma of formas) expect(TIPOS_DE_SILHUETA).toContain(forma)
      expect(new Set(formas).size, `painel ${n}: ${formas.join(', ')}`).toBeGreaterThan(1)
    }
  })

  it('a fonte prevista é o sistema principal do painel; a Visão geral fica sem palpite', () => {
    expect(nomeDaFonte('Fast (ordens, fila, máquinas)')).toBe('Fast')
    expect(fontePrevista(fichaDe(7))).toBe('Fast')
    expect(fontePrevista(fichaDe(1))).toBeNull()
  })

  it('as etapas da jornada vêm da ficha da Visão geral, na ordem', () => {
    const etapas = etapasDaJornada(fichaDe(1))
    expect(etapas.length).toBeGreaterThan(5)
    expect(etapas[0]).toBe('orçamento')
    expect(etapas.at(-1)).toBe('recebimento')
    expect(etapasDaJornada(fichaDe(7))).toEqual([])
  })
})

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import type { NumeroDoPainel } from '../dados/useIndicadores'
import { BarraDeMeta } from '../design/BarraDeMeta'
import { barraDoMes } from './barraDoMes'
import { porCodigo } from './dadosReais'

afterEach(cleanup)

const numero = (codigo: string, valor: number | null): NumeroDoPainel => ({
  codigo, nome: codigo, familia: 'F2', naEntrada: false, unidade: 'BRL', sentido: 'neutro', valor, nAmostra: null, periodoTipo: 'mes',
  comparacao: null, meta: null, estado: valor === null ? 'aguardando_implantacao' : 'com_dado', fonte: 'champions', geradoEm: new Date().toISOString(), referenciaAbrir: null,
})
const mes = (f: number | null, g: number | null, p: number | null, m: number | null) =>
  barraDoMes(porCodigo([numero('P01.F2.I01', f), numero('P01.F2.I02', g), numero('P01.F2.I03', p), numero('P01.F2.I04', m)]))
const texto = (e: Element | null) => (e?.textContent ?? '').replace(/\s/g, ' ')

describe('barra do mês', () => {
  it('as fatias são o que cada número acrescenta; a legenda diz o número inteiro e o total é a previsão', () => {
    const b = mes(400, 700, 900, 1000)
    expect(b.partes.map((x) => x.valor)).toEqual([400, 300, 200])
    expect(b.partes.reduce((s, x) => s + (x.valor ?? 0), 0)).toBe(900)
    expect(b.partes.map((x) => x.mostrar ?? x.valor)).toEqual([400, 700, 900])
    expect(b.meta).toBe(1000)
    const { container } = render(<BarraDeMeta rotulo="mês" partes={b.partes} meta={b.meta} estado="ok" parcial />)
    expect(texto(container)).toContain('700')
    expect(container.querySelector('[role="img"]')?.getAttribute('aria-label')?.replace(/\s/g, ' ')).toContain('Já garantido R$ 700')
  })

  it('sem previsão ainda, mostra o que há', () => {
    const b = mes(400, 700, null, 1000)
    expect(b.partes.map((x) => x.valor)).toEqual([400, 300, null])
    const { container } = render(<BarraDeMeta rotulo="mês" partes={b.partes} meta={b.meta} estado="ok" parcial />)
    expect(container.querySelector('[data-barra-de-meta]')?.getAttribute('data-estado')).toBe('ok')
  })

  it('garantido menor que o faturado não vira fatia negativa; sem faturado, nenhum número', () => {
    expect(mes(700, 400, null, null).partes[1]).toEqual({ rotulo: 'Já garantido', valor: 0, mostrar: 400 })
    const vazio = barraDoMes(new Map())
    expect(vazio.faturado).toBeNull()
    expect(vazio.partes.every((x) => x.valor === null)).toBe(true)
  })
})

// @vitest-environment node
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { contraste, lerTokens, medir, misturar, PARES } from './conferir-contraste'

const css = readFileSync(fileURLToPath(new URL('../src/design/tokens.css', import.meta.url)), 'utf8')

describe('conferir-contraste', () => {
  it('calcula o contraste WCAG: preto × branco = 21, cor × ela mesma = 1', () => {
    expect(contraste([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5)
    expect(contraste([120, 120, 120], [120, 120, 120])).toBe(1)
    expect(contraste([255, 255, 255], [0, 0, 0])).toBeCloseTo(21, 5)
  })

  it('mistura cor translúcida sobre o fundo', () => {
    expect(misturar([0, 0, 0], 0.5, [255, 255, 255])).toEqual([128, 128, 128])
    expect(misturar([10, 20, 30], 1, [255, 255, 255])).toEqual([10, 20, 30])
  })

  it('lê os tokens de cor dos dois temas', () => {
    const tokens = lerTokens(css)
    expect(tokens.claro.destaque).toEqual([154, 230, 0])
    expect(tokens.escuro.fundo).toEqual([5, 5, 6])
    expect(Object.keys(tokens.claro).sort()).toEqual(Object.keys(tokens.escuro).sort())
  })

  it('nenhum par usado na tela fica abaixo do mínimo, no claro e no escuro', () => {
    const medidas = medir(css)
    expect(medidas).toHaveLength(PARES.length * 2)
    expect(medidas.filter((m) => m.valor < m.minimo).map((m) => `${m.tema}: ${m.frente} × ${m.fundo}`)).toEqual([])
  })

  it('acusa o par que não passa', () => {
    const [claro] = medir(css, [{ frente: 'destaque', fundo: 'superficie', minimo: 4.5, uso: 'texto verde-limão sobre branco' }])
    expect(claro?.valor).toBeLessThan(4.5)
  })

  it('token inexistente é erro, não silêncio', () => {
    expect(() => medir(css, [{ frente: 'nao-existe', fundo: 'superficie', minimo: 3, uso: 'x' }])).toThrow(/não existe/)
  })
})

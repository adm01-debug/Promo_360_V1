import { describe, expect, it } from 'vitest'
import { CLASSE_DO_TOM, tomDoEstado } from './estado'
import { temaInicial } from '../design/tema'

describe('tomDoEstado', () => {
  it('pinta os estados das fichas', () => {
    expect(tomDoEstado('aguardando implantação')).toBe('cinza')
    expect(tomDoEstado('liga em parte')).toBe('ambar')
    expect(tomDoEstado(' Liga em parte ')).toBe('ambar')
  })

  it('estado desconhecido ou vazio é cinza, nunca verde', () => {
    for (const estado of ['', 'ligado', 'ok', 'saudável', 'qualquer coisa']) {
      expect(tomDoEstado(estado)).toBe('cinza')
    }
    expect(Object.values(CLASSE_DO_TOM).join(' ')).not.toMatch(/verde|green/)
  })
})

describe('temaInicial', () => {
  it('a escolha salva vence a preferência do computador', () => {
    expect(temaInicial('claro', true)).toBe('claro')
    expect(temaInicial('escuro', false)).toBe('escuro')
  })

  it('sem escolha salva (ou com valor inválido) segue o computador', () => {
    expect(temaInicial(null, true)).toBe('escuro')
    expect(temaInicial(null, false)).toBe('claro')
    expect(temaInicial('roxo', false)).toBe('claro')
  })
})

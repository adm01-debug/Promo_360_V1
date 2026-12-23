import { describe, expect, it } from 'vitest'
import { CLASSE_DO_TOM, corDoSemaforo, ICONE_DO_SEMAFORO, tomDoEstado, TOM_DO_SEMAFORO } from './estado'
import { temaInicial } from './tema'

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
    expect(CLASSE_DO_TOM.cinza).not.toMatch(/ok|verde|green|destaque/)
  })
})

describe('semáforo', () => {
  it('cor ausente ou desconhecida cai em cinza', () => {
    expect(corDoSemaforo(undefined)).toBe('cinza')
    expect(corDoSemaforo(null)).toBe('cinza')
    expect(corDoSemaforo('azul')).toBe('cinza')
    expect(corDoSemaforo('verde')).toBe('verde')
  })

  it('o verde do semáforo não é a cor de destaque, e cada cor tem ícone próprio', () => {
    expect(TOM_DO_SEMAFORO.verde).toBe('ok')
    expect(CLASSE_DO_TOM.ok).not.toContain('destaque')
    expect(new Set(Object.values(ICONE_DO_SEMAFORO)).size).toBe(4)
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

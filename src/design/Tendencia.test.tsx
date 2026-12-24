import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { posicoes, trechos } from './graficos/geometria'
import { temaDosGraficos } from './graficos/tema'
import { aplicarTema } from './tema'
import { Tendencia } from './Tendencia'

afterEach(() => {
  cleanup()
  delete document.documentElement.dataset.tema
  localStorage.clear()
})

const serie = (valores: (number | null)[]) =>
  valores.map((valor, i) => ({ data: `2026-12-${String(i + 1).padStart(2, '0')}`, valor }))

describe('Tendencia', () => {
  it('série com `null` no meio gera dois traços separados, sem interpolar', () => {
    const { container } = render(<Tendencia rotulo="Série de demonstração" pontos={serie([1, 2, 3, null, 5, 6])} />)
    expect(container.querySelectorAll('path[data-traco]')).toHaveLength(2)
    expect(trechos(posicoes(serie([1, 2, 3, null, 5, 6]), 120, 44)).map((t) => t.length)).toEqual([3, 2])
  })

  it('ponto isolado entre dois buracos vira um ponto, não uma linha', () => {
    const { container } = render(<Tendencia rotulo="Série" pontos={serie([1, 2, null, 4, null, 6, 7])} />)
    expect(container.querySelectorAll('path[data-traco]')).toHaveLength(2)
    expect(container.querySelectorAll('[data-ponto-solto]')).toHaveLength(1)
  })

  it('série curta mostra "histórico em formação"', () => {
    const { container } = render(<Tendencia rotulo="Série" pontos={serie([1, null, 3])} minimoDePontos={7} />)
    expect(screen.getByText('histórico em formação')).toBeTruthy()
    expect(container.querySelector('[data-tendencia]')).toBeNull()
    cleanup()
    render(<Tendencia rotulo="Série" pontos={[]} />)
    expect(screen.getByText('histórico em formação')).toBeTruthy()
  })

  it('texto alternativo traz primeiro valor, último valor e período', () => {
    render(<Tendencia rotulo="Série de demonstração" pontos={serie([10, 20, null, 40])} sentido="maior-melhor" />)
    const grafico = screen.getByRole('img')
    expect(grafico.getAttribute('aria-label')).toBe(
      'Série de demonstração: de 10 em 01/12/2026 a 40 em 04/12/2026; 3 pontos; 1 sem dado; quanto maior, melhor',
    )
  })

  it('variante de barras desenha uma barra por ponto com valor', () => {
    const { container } = render(<Tendencia rotulo="Série" variante="barras" pontos={serie([1, null, 3, 4])} />)
    expect(container.querySelectorAll('[data-barra]')).toHaveLength(3)
  })
})

describe('tema dos gráficos', () => {
  // Grade, rótulo flutuante e área agora saem de tokens que já mudam com o tema (`--grade`, `--bolha`):
  // o que difere aqui é o brilho e os tons neutros.
  it('devolve valores diferentes no claro e no escuro', () => {
    const claro = temaDosGraficos('claro')
    const escuro = temaDosGraficos('escuro')
    expect(claro.neutros).not.toEqual(escuro.neutros)
    expect(claro.grade).toBe('var(--grade)')
    expect(claro.dica.fundo).toContain('var(--bolha)')
    expect(claro.brilho).toBe(false)
    expect(escuro.brilho).toBe(true)
  })

  it('sem argumento lê o tema ativo da página', () => {
    aplicarTema('escuro')
    expect(temaDosGraficos().tema).toBe('escuro')
    aplicarTema('claro')
    expect(temaDosGraficos().tema).toBe('claro')
  })

  it('usa só tokens: a série é a cor de destaque e as comparações são neutras', () => {
    const tema = temaDosGraficos('claro')
    expect(tema.serie).toContain('var(--destaque)')
    for (const cor of [...tema.neutros, tema.grade, tema.eixo]) expect(cor).toMatch(/var\(--[a-z-]+\)/)
  })
})

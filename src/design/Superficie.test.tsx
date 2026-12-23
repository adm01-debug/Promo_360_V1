import { afterEach, describe, expect, it } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { Fundo } from './Fundo'
import { Superficie } from './Superficie'
import { aplicarVidro, lerVidro, vidroInicial } from './tema'

describe('Superficie', () => {
  afterEach(() => {
    cleanup()
    delete document.documentElement.dataset.vidro
    localStorage.clear()
  })

  it('usa a classe de cada nível', () => {
    render(
      <>
        <Superficie data-testid="a">a</Superficie>
        <Superficie nivel="solida" data-testid="b">
          b
        </Superficie>
        <Superficie nivel="relevo" data-testid="c">
          c
        </Superficie>
      </>,
    )
    expect(screen.getByTestId('a').className).toContain('vidro')
    expect(screen.getByTestId('b').className).toContain('superficie-solida')
    expect(screen.getByTestId('c').className).toContain('superficie-relevo')
  })

  it("com data-vidro='desligado' o cartão recebe a classe sólida, e volta ao religar", () => {
    render(<Superficie data-testid="cartao">conteúdo</Superficie>)
    const cartao = screen.getByTestId('cartao')
    expect(cartao.classList.contains('vidro')).toBe(true)

    act(() => aplicarVidro('desligado'))
    expect(document.documentElement.dataset.vidro).toBe('desligado')
    expect(cartao.classList.contains('superficie-solida')).toBe(true)
    expect(cartao.classList.contains('vidro')).toBe(false)
    expect(lerVidro()).toBe('desligado')

    act(() => aplicarVidro('ligado'))
    expect(cartao.classList.contains('vidro')).toBe(true)
  })

  it('só "desligado" salvo desliga o desenho completo', () => {
    expect(vidroInicial(null)).toBe('ligado')
    expect(vidroInicial('qualquer')).toBe('ligado')
    expect(vidroInicial('desligado')).toBe('desligado')
  })

  it('aceita outro elemento e repassa atributos', () => {
    render(
      <Superficie como="section" aria-label="Bloco" respiro="nenhum">
        x
      </Superficie>,
    )
    const bloco = screen.getByRole('region', { name: 'Bloco' })
    expect(bloco.tagName).toBe('SECTION')
    expect(bloco.className).not.toContain('p-6')
  })
})

describe('Fundo', () => {
  afterEach(cleanup)

  it('é só decoração: fora da leitura de tela e sem texto', () => {
    const { container } = render(<Fundo />)
    const fundo = container.querySelector('[data-fundo]')
    expect(fundo?.getAttribute('aria-hidden')).toBe('true')
    expect(fundo?.textContent).toBe('')
  })
})

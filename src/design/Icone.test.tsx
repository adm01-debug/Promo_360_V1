import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { PAINEIS } from '../paineis/fichas'
import { Icone } from './Icone'
import { NOMES_DE_ICONE } from './icones'
import { ICONE_DO_GRUPO, ICONE_DO_PAINEL, iconeDoPainel } from './iconesDosPaineis'

describe('Icone', () => {
  afterEach(cleanup)

  it('sem rótulo é decoração: aria-hidden', () => {
    const { container } = render(<Icone nome="sino" />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('aria-hidden')).toBe('true')
    expect(svg?.getAttribute('width')).toBe('20')
  })

  it('com rótulo vira imagem com nome', () => {
    render(<Icone nome="sino" tamanho={24} rotulo="Alertas" />)
    const imagem = screen.getByRole('img', { name: 'Alertas' })
    expect(imagem.getAttribute('width')).toBe('24')
    expect(imagem.hasAttribute('aria-hidden')).toBe(false)
  })
})

describe('ícones dos painéis', () => {
  it('tem 13 entradas, uma para cada painel de PAINEIS', () => {
    expect(Object.keys(ICONE_DO_PAINEL)).toHaveLength(13)
    expect(Object.keys(ICONE_DO_PAINEL).sort()).toEqual(PAINEIS.map((p) => p.slug).sort())
  })

  it('todo ícone de painel e de grupo existe na biblioteca', () => {
    for (const nome of [...Object.values(ICONE_DO_PAINEL), ...Object.values(ICONE_DO_GRUPO)]) {
      expect(NOMES_DE_ICONE).toContain(nome)
    }
    expect(Object.keys(ICONE_DO_GRUPO)).toHaveLength(5)
  })

  it('endereço desconhecido cai no ícone neutro', () => {
    expect(iconeDoPainel('nao-existe')).toBe('camadas')
    expect(iconeDoPainel('gravacao')).toBe('gravacao')
  })
})

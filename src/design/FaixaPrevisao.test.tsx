import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { FaixaPrevisao } from './FaixaPrevisao'
import type { SeloDePrevisao } from './textosDeEstado'

afterEach(cleanup)

const base = {
  codigo: 'PRV-00',
  rotulo: 'Previsão de demonstração',
  maisProvavel: 120,
  faixa: { minimo: 100, maximo: 150 },
  fato: 80,
  estimado: 40,
  selo: 'estimativa-simples' as const,
  erroMedio: 9,
  previstaEm: '2026-12-23T12:00:00Z',
  formato: 'inteiro' as const,
  estado: 'ok' as const,
}

describe('FaixaPrevisao', () => {
  it('os três selos renderizam o texto certo', () => {
    const textos: Record<SeloDePrevisao, string> = {
      'baseada-em-fatos': 'Baseada em fatos',
      'estimativa-simples': 'Estimativa simples',
      'modelo-testado': 'Modelo testado',
    }
    for (const [selo, texto] of Object.entries(textos) as [SeloDePrevisao, string][]) {
      const { unmount } = render(<FaixaPrevisao {...base} selo={selo} />)
      expect(screen.getByText(texto)).toBeTruthy()
      // a palavra "previsão" está sempre à vista em todo estado `ok`
      expect(screen.getByText('previsão')).toBeTruthy()
      unmount()
    }
  })

  it('sem `faixa`, não mostra o número isolado e cai em EstadoVazio', () => {
    const { container } = render(<FaixaPrevisao {...base} faixa={null} />)
    expect(container.querySelector('[data-mais-provavel]')).toBeNull()
    expect(container.querySelector('[data-vazio="sem-dado"]')).not.toBeNull()
    expect(screen.getByText('previsão sem faixa não é exibida')).toBeTruthy()
    expect(container.textContent).not.toContain('120')
  })

  it('previsão feita só de fatos aparece sem faixa', () => {
    const { container } = render(<FaixaPrevisao {...base} selo="baseada-em-fatos" faixa={null} meta={200} anterior={110} />)
    expect(container.querySelector('[data-mais-provavel]')?.textContent).toBe('120')
    expect(container.textContent).not.toContain('Faixa')
    expect(container.textContent).toContain('Meta: 200')
    expect(container.querySelector('[data-anterior]')?.textContent).toBe('Antes era 110')
  })

  it('sem medições, mostra "acerto ainda não medido"', () => {
    const { container } = render(<FaixaPrevisao {...base} erroMedio={null} />)
    expect(container.querySelector('[data-acerto]')?.textContent).toBe('acerto ainda não medido')
    cleanup()
    render(<FaixaPrevisao {...base} />)
    expect(screen.getByText('9%')).toBeTruthy()
  })

  it('mostra o mais provável, a faixa, fato × estimado e a data, tudo como recebeu', () => {
    const { container } = render(<FaixaPrevisao {...base} faixa={{ ...base.faixa, texto: 'leitura da faixa' }} />)
    expect(container.querySelector('[data-mais-provavel]')?.textContent).toBe('120')
    expect(container.textContent).toContain('de 100 a 150')
    expect(container.textContent).toContain('leitura da faixa')
    expect(container.querySelector('[data-parte="fato"]')).not.toBeNull()
    expect(container.querySelector('[data-parte="estimado"]')?.className).toContain('border-dashed')
    expect(container.textContent).toContain('prevista em 23/12/2026 09:00')
  })

  it('sem histórico suficiente o cartão inteiro vira "histórico em formação"', () => {
    const { container } = render(<FaixaPrevisao {...base} estado="historico-em-formacao" />)
    expect(screen.getByText('histórico em formação')).toBeTruthy()
    expect(container.querySelector('[data-mais-provavel]')).toBeNull()
    expect(container.querySelector('[data-barra-da-faixa]')).toBeNull()
  })

  it('"posso confiar?" chama `aoAbrirConfianca`', () => {
    const aoAbrirConfianca = vi.fn()
    render(<FaixaPrevisao {...base} aoAbrirConfianca={aoAbrirConfianca} />)
    fireEvent.click(screen.getByRole('button', { name: 'posso confiar?' }))
    expect(aoAbrirConfianca).toHaveBeenCalledTimes(1)
  })
})

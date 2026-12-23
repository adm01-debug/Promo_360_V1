import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { LinhaDoDia, type Trilha } from './LinhaDoDia'
import { LinhaDoPedido } from './LinhaDoPedido'

afterEach(cleanup)

const TRILHAS: Trilha[] = [
  {
    nome: 'Trilha A',
    fonte: 'Sistema A',
    trechos: [
      { inicio: '08:00', fim: '10:00', estado: 'ativo' },
      { inicio: '10:00', fim: '10:30', estado: 'parado' },
      { inicio: '10:30', fim: '11:00', estado: 'fora_previsto' },
      { inicio: '11:00', fim: '12:00', estado: 'sem_dado' },
    ],
  },
  { nome: 'Trilha B', fonte: 'Sistema B', indisponivel: true, trechos: [{ inicio: '08:00', fim: '12:00', estado: 'ativo' }] },
]

const ESCALA = { inicio: '08:00', fim: '18:00' }

describe('LinhaDoDia', () => {
  it('os quatro estados renderizam rótulo e padrão distintos', () => {
    const { container } = render(<LinhaDoDia rotulo="Linha de demonstração" trilhas={TRILHAS} escala={ESCALA} explicado={76} />)
    const trechos = [...container.querySelectorAll('[data-trecho]')]
    expect(trechos.map((t) => t.getAttribute('data-trecho'))).toEqual(['ativo', 'parado', 'fora_previsto', 'sem_dado'])
    const padroes = trechos.map((t) => t.className.split(' ').find((c) => c.startsWith('padrao-')))
    expect(new Set(padroes).size).toBe(4)
    expect(trechos.map((t) => t.getAttribute('aria-label'))).toEqual([
      'Trilha A: ativo, das 08:00 às 10:00',
      'Trilha A: parado, das 10:00 às 10:30',
      'Trilha A: fora do previsto, das 10:30 às 11:00',
      'Trilha A: sem dado, das 11:00 às 12:00',
    ])
    const legenda = within(screen.getByRole('list', { name: 'Legenda' })).getAllByRole('listitem')
    expect(legenda.map((li) => li.textContent)).toEqual(['ativo', 'parado', 'fora do previsto', 'sem dado'])
  })

  it('`sem_dado` é cinza hachurado e nunca usa o padrão de parado', () => {
    const { container } = render(<LinhaDoDia rotulo="Linha" trilhas={TRILHAS} escala={ESCALA} explicado={76} />)
    const semDado = container.querySelector('[data-trecho="sem_dado"]')!
    expect(semDado.className).toContain('padrao-sem-dado')
    expect(semDado.className).not.toContain('padrao-parado')
  })

  it('trilha com `indisponivel` não desenha trechos', () => {
    const { container } = render(<LinhaDoDia rotulo="Linha" trilhas={TRILHAS} escala={ESCALA} explicado={76} />)
    const trilha = container.querySelector('[data-trilha="Trilha B"]')!
    expect(trilha.querySelectorAll('[data-trecho]')).toHaveLength(0)
    expect(within(trilha as HTMLElement).getByText('indisponível')).toBeTruthy()
  })

  it('sem escala aparece "escala não cadastrada"; com escala, não', () => {
    render(<LinhaDoDia rotulo="Linha" trilhas={TRILHAS} escala={null} explicado={76} />)
    expect(screen.getByText('escala não cadastrada')).toBeTruthy()
    cleanup()
    render(<LinhaDoDia rotulo="Linha" trilhas={TRILHAS} escala={ESCALA} explicado={76} />)
    expect(screen.queryByText('escala não cadastrada')).toBeNull()
  })

  it('"% do dia explicado" é o número recebido; ausente vira "sem dado"', () => {
    const { container } = render(<LinhaDoDia rotulo="Linha" trilhas={TRILHAS} escala={ESCALA} explicado={76} />)
    expect(container.querySelector('[data-explicado]')?.textContent).toBe('76%do dia explicado')
    cleanup()
    const outra = render(<LinhaDoDia rotulo="Linha" trilhas={TRILHAS} escala={ESCALA} explicado={null} />)
    expect(outra.container.querySelector('[data-explicado]')?.textContent).toContain('sem dado')
  })

  it('clique em trecho chama `aoAbrir`; sem permissão não desenha nada', () => {
    const aoAbrir = vi.fn()
    render(<LinhaDoDia rotulo="Linha" trilhas={TRILHAS} escala={ESCALA} explicado={76} aoAbrir={aoAbrir} />)
    fireEvent.click(screen.getByRole('button', { name: 'Trilha A: parado, das 10:00 às 10:30' }))
    expect(aoAbrir).toHaveBeenCalledWith('Trilha A', TRILHAS[0]!.trechos[1])
    cleanup()
    const { container } = render(
      <LinhaDoDia rotulo="Linha" trilhas={TRILHAS} escala={ESCALA} explicado={76} estado="sem-permissao" />,
    )
    expect(container.querySelectorAll('[data-trecho]')).toHaveLength(0)
    expect(container.textContent).not.toContain('76')
  })
})

describe('LinhaDoPedido', () => {
  const etapas = [
    { nome: 'Etapa A', trabalhado: 90, espera: 200, voltas: 2, estado: 'ok' as const },
    { nome: 'Etapa B', trabalhado: null, espera: null, voltas: null, estado: 'ok' as const },
    { nome: 'Etapa C', trabalhado: 30, espera: null, voltas: 0, estado: 'ok' as const },
  ]

  it('etapa nula mostra "aguardando implantação", sem barra', () => {
    const { container } = render(<LinhaDoPedido rotulo="Pedido de demonstração" etapas={etapas} />)
    const nula = container.querySelector('[data-etapa="Etapa B"]') as HTMLElement
    expect(within(nula).getByText('aguardando implantação')).toBeTruthy()
    expect(nula.querySelector('[data-barra]')).toBeNull()
  })

  it('mostra trabalhado e espera em duração, as voltas, e nenhuma média', () => {
    const { container } = render(<LinhaDoPedido rotulo="Pedido" etapas={etapas} />)
    const a = container.querySelector('[data-etapa="Etapa A"]') as HTMLElement
    expect(a.textContent).toContain('trabalhado 1 h 30 min')
    expect(a.textContent).toContain('espera 3 h 20 min')
    expect(a.textContent).toContain('voltou 2 vezes')
    expect(a.querySelector('[data-barra="espera"]')?.className).toContain('padrao-espera')
    const c = container.querySelector('[data-etapa="Etapa C"]') as HTMLElement
    expect(c.textContent).toContain('espera sem dado')
    expect(c.querySelector('[data-barra="espera"]')).toBeNull()
    expect(container.textContent).not.toMatch(/média/i)
  })

  it('clique na etapa chama `aoAbrir`', () => {
    const aoAbrir = vi.fn()
    render(<LinhaDoPedido rotulo="Pedido" etapas={etapas} aoAbrir={aoAbrir} />)
    fireEvent.click(screen.getByRole('button', { name: /Etapa A/ }))
    expect(aoAbrir).toHaveBeenCalledWith('Etapa A')
    expect(screen.queryByRole('button', { name: /Etapa B/ })).toBeNull()
  })
})

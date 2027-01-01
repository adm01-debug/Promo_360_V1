import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { BarraEtapas, type Etapa } from './BarraEtapas'
import { Cascata, type PassoDaCascata } from './Cascata'
import { MapaCalor } from './MapaCalor'

afterEach(cleanup)

const etapa = (nome: string, quantidade: number | null, gargalo = false, estado: Etapa['estado'] = 'ok'): Etapa => ({
  nome,
  quantidade,
  valor: quantidade === null ? null : quantidade * 1000,
  diasParados: quantidade === null ? null : 2,
  gargalo,
  estado,
})

describe('BarraEtapas', () => {
  it('mantém a ordem recebida e marca um só gargalo', () => {
    render(
      <BarraEtapas
        rotulo="Jornada de demonstração"
        etapas={[etapa('Etapa C', 3), etapa('Etapa A', 9, true), etapa('Etapa B', 5, true)]}
      />,
    )
    const itens = within(screen.getByRole('list', { name: 'Jornada de demonstração' })).getAllByRole('listitem')
    expect(itens.map((li) => li.getAttribute('data-etapa'))).toEqual(['Etapa C', 'Etapa A', 'Etapa B'])
    expect(screen.getAllByText('gargalo')).toHaveLength(1)
    expect(within(itens[1]!).getByText('gargalo')).toBeTruthy()
  })

  it('etapa sem dado fica cinza com "aguardando implantação" e não vira gargalo', () => {
    const { container } = render(
      <BarraEtapas rotulo="Jornada" etapas={[etapa('Etapa A', 4), etapa('Etapa B', null, true, 'aguardando-implantacao')]} />,
    )
    const semDado = container.querySelector('[data-etapa="Etapa B"]')!
    expect(semDado.getAttribute('data-estado')).toBe('aguardando-implantacao')
    expect(within(semDado as HTMLElement).getByText('aguardando implantação')).toBeTruthy()
    expect(screen.queryByText('gargalo')).toBeNull()
    expect(semDado.textContent).not.toMatch(/\d{2,}/)
  })

  it('mostra o estado do dado em texto: quantidade ausente é "sem dado", não zero', () => {
    const { container } = render(<BarraEtapas rotulo="Jornada" etapas={[{ ...etapa('Etapa A', 4), quantidade: null }]} />)
    expect(within(container.querySelector('[data-etapa="Etapa A"]') as HTMLElement).getByText('sem dado')).toBeTruthy()
  })
})

const PASSOS: PassoDaCascata[] = [
  { rotulo: 'Preço de lista', valor: 1000, tipo: 'inicio' },
  { rotulo: 'Desconto', valor: 100, tipo: 'reducao' },
  { rotulo: 'Custo', valor: 500, tipo: 'reducao' },
  { rotulo: 'Margem de contribuição', valor: 400, tipo: 'total' },
]

describe('Cascata', () => {
  it('L11 - com todos os passos desenha as barras e o total recebido', () => {
    const { container } = render(<Cascata rotulo="Cascata de demonstração" passos={PASSOS} estadoDaMargem="fechada" />)
    expect(container.querySelectorAll('[data-barra]')).toHaveLength(4)
    expect(container.querySelector('[data-passo="total"] [data-barra]')).not.toBeNull()
    expect(screen.getByText('margem fechada')).toBeTruthy()
  })

  it('com passo nulo mostra "sem dado" no passo e não desenha total', () => {
    const passos = PASSOS.map((p) => (p.rotulo === 'Custo' ? { ...p, valor: null } : p))
    const { container } = render(<Cascata rotulo="Cascata" passos={passos} estadoDaMargem="provisoria" />)
    const custo = [...container.querySelectorAll('li')].find((li) => li.textContent?.includes('Custo'))!
    expect(within(custo).getByText('sem dado')).toBeTruthy()
    expect(custo.querySelector('[data-barra]')).toBeNull()
    expect(container.querySelector('[data-passo="total"] [data-barra]')).toBeNull()
    expect(container.querySelector('[data-passo="total"]')?.textContent).toContain('sem dado')
    // o que veio antes do buraco continua desenhado
    expect(container.querySelectorAll('[data-barra]')).toHaveLength(2)
  })

  it('mostra o estado da margem em texto nos três estados', () => {
    for (const [estado, texto] of [
      ['prevista', 'margem prevista'],
      ['provisoria', 'margem provisória'],
      ['fechada', 'margem fechada'],
    ] as const) {
      const { unmount } = render(<Cascata rotulo="Cascata" passos={PASSOS} estadoDaMargem={estado} />)
      expect(screen.getByText(texto)).toBeTruthy()
      unmount()
    }
  })
})

describe('MapaCalor', () => {
  const mapa = (
    <MapaCalor
      rotulo="Mapa de demonstração"
      linhas={['Linha A', 'Linha B']}
      colunas={['Coluna 1', 'Coluna 2']}
      celulas={[
        [0, 10],
        [null, 5],
      ]}
    />
  )

  it('célula nula não usa a cor do valor zero', () => {
    const { container } = render(mapa)
    const zero = container.querySelector('[title="Linha A, Coluna 1: 0"]')!
    const nula = container.querySelector('[title="Linha B, Coluna 1: sem dado"]')!
    expect(zero.getAttribute('data-celula')).toBe('0')
    expect(nula.getAttribute('data-celula')).toBe('sem-dado')
    expect(nula.className).toContain('hachura')
    expect(zero.className).not.toContain('hachura')
    expect(nula.className).not.toBe(zero.className)
  })

  it('valor por extenso na dica e para leitor de tela; sem dado vem em texto', () => {
    const { container } = render(mapa)
    expect(screen.getByRole('table', { name: 'Mapa de demonstração' })).toBeTruthy()
    expect(container.querySelector('[title="Linha A, Coluna 2: 10"]')?.textContent).toBe('10')
    expect(container.querySelector('[title="Linha B, Coluna 1: sem dado"]')?.textContent).toBe('sem dado')
    expect(screen.getAllByRole('rowheader').map((th) => th.textContent)).toEqual(['Linha A', 'Linha B'])
  })

  it('usa um só matiz, neutro: nenhuma cor de estado nem de destaque', () => {
    const { container } = render(mapa)
    expect(container.innerHTML).not.toMatch(/ok-|critico-|ambar-|destaque/)
  })
})

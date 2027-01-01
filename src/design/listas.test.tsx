import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { ListaAtencao, type ItemDeAtencao } from './ListaAtencao'
import { TabelaIndicadores, type LinhaDeIndicador } from './TabelaIndicadores'
import { ativarPeloTeclado, focaveis } from './teste/teclado'

afterEach(cleanup)

const item = (n: number, causa = `causa-${n}`): ItemDeAtencao => ({
  id: `item-${n}`,
  causa,
  titulo: `Item de demonstração ${n}`,
  detalhe: 'detalhe de demonstração',
  area: 'Área A',
  gravidade: n === 1 ? 'critica' : 'atencao',
  desde: '2026-12-23T12:00:00Z',
  referenciaAbrir: `https://sistema-a.exemplo.invalid/item/${n}`,
})

describe('ListaAtencao', () => {
  it('10 itens de entrada renderizam 7 e o texto "mais 3"', () => {
    const { container } = render(<ListaAtencao itens={Array.from({ length: 10 }, (_, i) => item(i + 1))} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(7)
    expect(container.querySelector('[data-restantes]')?.textContent).toBe('mais 3 em Alertas')
    expect(container.querySelector('[data-contagem]')?.textContent).toBe('10 precisam de ação')
  })

  it('dois itens com a mesma `causa` viram um', () => {
    render(<ListaAtencao itens={[item(1, 'mesma'), item(2, 'mesma'), item(3)]} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Item de demonstração 1')).toBeTruthy()
    expect(screen.queryByText('Item de demonstração 2')).toBeNull()
  })

  it('a única ação é abrir no sistema dono; não existe "marcar como lido"', () => {
    const { container } = render(<ListaAtencao itens={[item(1)]} />)
    const ligacao = screen.getByRole('link', { name: /Abrir no sistema de origem/ })
    expect(ligacao.getAttribute('target')).toBe('_blank')
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(container.textContent).not.toMatch(/lido|dispensar|ocultar/i)
  })

  it('L12 - com o quadro de tarefas do dono, "Delegar" abre lá; sem ele, ou sem https, o botão não existe', () => {
    render(<ListaAtencao itens={[{ ...item(1), delegarEm: 'https://sistema-a.exemplo.invalid/tarefas' }, { ...item(2), delegarEm: 'javascript:alert(1)' }, item(3)]} />)
    const botoes = screen.getAllByRole('link', { name: /Delegar/ })
    expect(botoes).toHaveLength(1)
    expect(botoes[0]?.getAttribute('href')).toBe('https://sistema-a.exemplo.invalid/tarefas')
    expect(botoes[0]?.getAttribute('target')).toBe('_blank')
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('cada item diz a gravidade em texto, além da cor', () => {
    render(<ListaAtencao itens={[item(1), item(2)]} />)
    expect(screen.getByText('crítico')).toBeTruthy()
    expect(screen.getByText('atenção')).toBeTruthy()
  })

  it('lista vazia com hora da avaliação: "nada pede a sua atenção agora", em cinza neutro', () => {
    const { container } = render(<ListaAtencao itens={[]} avaliadoEm="2026-12-23T17:05:00Z" agora={new Date('2026-12-23T17:06:00Z')} />)
    const vazia = container.querySelector('[data-lista-vazia]')
    expect(vazia?.textContent).toContain('nada pede a sua atenção agora')
    expect(vazia?.textContent).toContain('última avaliação 23/12/2026 14:05')
    expect(container.innerHTML).not.toMatch(/ok-texto|ok-fundo/)
  })

  it('lista vazia sem a hora da avaliação mostra "sem dado", nunca "tudo certo"', () => {
    render(<ListaAtencao itens={[]} />)
    expect(screen.getByText('sem dado')).toBeTruthy()
    expect(screen.queryByText('nada pede a sua atenção agora')).toBeNull()
  })

  it('sem permissão não revela itens nem contagem', () => {
    const { container } = render(<ListaAtencao itens={[item(1), item(2)]} estado="sem-permissao" />)
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    expect(container.querySelector('[data-contagem]')).toBeNull()
    expect(screen.getByText('você não tem acesso a este conteúdo')).toBeTruthy()
  })
})

const linha = (codigo: string, nome: string, valor: number | null): LinhaDeIndicador => ({
  codigo,
  nome,
  valor,
  formato: 'inteiro',
  estado: valor === null ? 'sem-dado' : 'ok',
  meta: 'sua-meta',
})

const LINHAS = [
  linha('P00.F1.I01', 'Beta', 20),
  linha('P00.F1.I02', 'Alfa', null),
  linha('P00.F1.I03', 'Gama', 5),
  linha('P00.F1.I04', 'Delta', 90),
]

const codigos = () => screen.getAllByRole('row').slice(1).map((tr) => tr.getAttribute('data-codigo'))

describe('TabelaIndicadores', () => {
  it('ordenar por valor deixa as linhas sem dado no fim, nas duas direções', () => {
    render(<TabelaIndicadores titulo="Família de demonstração" linhas={LINHAS} />)
    expect(codigos()).toEqual(['P00.F1.I01', 'P00.F1.I02', 'P00.F1.I03', 'P00.F1.I04'])

    const valor = screen.getByRole('button', { name: /Valor/ })
    fireEvent.click(valor)
    expect(codigos()).toEqual(['P00.F1.I04', 'P00.F1.I01', 'P00.F1.I03', 'P00.F1.I02'])
    expect(screen.getByRole('columnheader', { name: /Valor/ }).getAttribute('aria-sort')).toBe('descending')

    fireEvent.click(valor)
    expect(codigos()).toEqual(['P00.F1.I03', 'P00.F1.I01', 'P00.F1.I04', 'P00.F1.I02'])
    expect(screen.getByRole('columnheader', { name: /Valor/ }).getAttribute('aria-sort')).toBe('ascending')
  })

  it('linha sem dado mostra pílula cinza, e não um zero', () => {
    render(<TabelaIndicadores titulo="Família" linhas={LINHAS} />)
    const semDado = screen.getAllByRole('row').find((tr) => tr.getAttribute('data-codigo') === 'P00.F1.I02')!
    expect(within(semDado).getByText('sem dado').closest('[data-tom]')?.getAttribute('data-tom')).toBe('cinza')
    expect(semDado.textContent).not.toMatch(/\b0\b/)
    expect(within(semDado).getByText('meta a definir')).toBeTruthy()
  })

  it('teclado: cabeçalhos e linhas são botões nativos, alcançáveis com Tab e ativados com Enter', () => {
    const aoAbrir = vi.fn()
    render(<TabelaIndicadores titulo="Família" linhas={LINHAS} aoAbrir={aoAbrir} />)
    const ordemDoFoco = focaveis().map((e) => e.textContent ?? '')
    expect(ordemDoFoco[0]).toContain('Indicador')
    expect(ordemDoFoco[1]).toContain('Valor')
    expect(ordemDoFoco.slice(2).map((t) => t.split(' — ')[0])).toEqual(['Beta', 'Alfa', 'Gama', 'Delta'])

    ativarPeloTeclado(screen.getByRole('button', { name: /Indicador/ }), 'Enter')
    expect(codigos()).toEqual(['P00.F1.I02', 'P00.F1.I01', 'P00.F1.I04', 'P00.F1.I03'])

    ativarPeloTeclado(screen.getByRole('button', { name: /Gama/ }), ' ')
    expect(aoAbrir).toHaveBeenCalledWith('P00.F1.I03')
  })

  it('estado da tabela inteira passa pelo EstadoVazio; sem linhas é "sem dado"', () => {
    render(<TabelaIndicadores titulo="Família" linhas={LINHAS} estado="sem-permissao" />)
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.getByText('você não tem acesso a este conteúdo')).toBeTruthy()
    cleanup()
    render(<TabelaIndicadores titulo="Família" linhas={[]} />)
    expect(screen.getByText('sem dado')).toBeTruthy()
  })
})

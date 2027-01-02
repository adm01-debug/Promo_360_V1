import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { FalhaDeLeitura } from '../dados/leituraDoMotor'
import type { LinhaDaAbertura } from '../dados/useAbertura'
import { recorteDe } from '../dados/useRecorte'
import { AberturaDoNumero } from './AberturaDoNumero'
import { pontosPorDia } from './pontosPorDia'

afterEach(cleanup)

const linha = (rotulo: string, valor: number, troca: Partial<LinhaDaAbertura> = {}): LinhaDaAbertura => ({
  chave: rotulo, rotulo, valor, unidade: 'R$', fonte: 'champions', geradoEm: '2027-01-15T13:00:00Z', referenciaAbrir: null, total: 2, ...troca,
})
const CORTES = [{ dimensao: 'cliente', nome: 'Cliente' }, { dimensao: 'ramo', nome: 'Ramo de atividade' }]
const ponto = (dia: string, valor: number) => ({ dia, valor, periodoTipo: 'mes' })

function abrir(troca: Partial<Parameters<typeof AberturaDoNumero>[0]> = {}, endereco = '') {
  return render(
    <AberturaDoNumero painel={2} codigo="P02.E.05" nome="Ticket médio" unidade="R$" recorte={recorteDe(new URLSearchParams(endereco))}
      lerHistorico={() => Promise.resolve([ponto('2027-01-13', 10), ponto('2027-01-15', 30)])}
      lerDimensoes={() => Promise.resolve(CORTES)}
      lerLista={() => Promise.resolve([linha('Cooperativa A', 900, { referenciaAbrir: 'https://exemplo.invalid/a' }), linha('Cooperativa B', 500)])}
      lerOsCasos={() => Promise.resolve([])}
      {...troca}
    />,
  )
}

describe('abertura do número', () => {
  it('dia sem leitura fica como buraco, nunca ligado por cima', () => {
    expect(pontosPorDia([ponto('2027-01-13', 10), ponto('2027-01-15', 30)], 1)).toEqual([
      { data: '2027-01-13', valor: 10 }, { data: '2027-01-14', valor: null }, { data: '2027-01-15', valor: 30 },
    ])
    expect(pontosPorDia([], 1)).toEqual([])
  })

  it('L2 - mostra o histórico, a lista do maior ao menor, a fonte e o link seguro', async () => {
    abrir()
    const lista = await screen.findByRole('list')
    expect(within(lista).getAllByRole('listitem').map((li) => li.textContent)).toEqual([expect.stringContaining('Cooperativa A'), expect.stringContaining('Cooperativa B')])
    expect(within(lista).getByRole('link', { name: 'Cooperativa A' }).getAttribute('href')).toBe('https://exemplo.invalid/a')
    expect(screen.getByRole('img', { name: /Ticket médio/ })).toBeTruthy()
    expect(screen.getByText('Cada ponto é o acumulado do mês até o dia.')).toBeTruthy()
    expect(screen.getByText('2 linhas')).toBeTruthy()
  })

  it('trocar o corte relê; lista cortada diz quantas são', async () => {
    const lerLista = vi.fn(() => Promise.resolve([linha('X', 1, { total: 80 })]))
    abrir({ lerLista })
    expect(await screen.findByText('As 1 maiores de 80')).toBeTruthy()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'ramo' } })
    await waitFor(() => expect(lerLista).toHaveBeenLastCalledWith(2, 'P02.E.05', 'ramo', { empresa: 'todas' }, 'este_mes'))
  })

  it('sem corte e sem histórico (ou banco sem a função), não desenha nada', async () => {
    const lerHistorico = vi.fn(() => Promise.resolve(null))
    const { container } = abrir({ lerHistorico, lerDimensoes: () => Promise.resolve(null) })
    await waitFor(() => expect(lerHistorico).toHaveBeenCalled())
    expect(container.textContent).toBe('')
  })

  it('com uma pessoa escolhida não há lista; a recusa do banco vira "sem acesso"', async () => {
    abrir({}, 'pessoa=p-1')
    await screen.findByRole('img', { name: /Ticket médio/ })
    expect(screen.queryByRole('list')).toBeNull()
    cleanup()
    abrir({ lerLista: () => Promise.reject(new FalhaDeLeitura('x', 'sem-permissao')) })
    expect(await screen.findByText('você não tem acesso a este conteúdo')).toBeTruthy()
  })

  it('L3 - um por um: quem, quando, o que segue aberto, a duração e a contagem', async () => {
    const caso = { aberto: false, pessoa: null, cliente: null, tipo: null, valor: null, unidade: null, referenciaAbrir: null, fonte: 'dp', geradoEm: '2027-01-15T13:00:00Z', total: 3 }
    abrir({
      lerOsCasos: () =>
        Promise.resolve([
          { ...caso, quando: '2027-01-15T15:00:00+00:00', pessoa: 'Pessoa Um', tipo: 'atestado', valor: 2, unidade: 'dias_uteis' },
          { ...caso, quando: '2027-01-14T13:30:00+00:00', cliente: 'Cooperativa Nove', tipo: 'ligacao-perdida', aberto: true },
        ]),
    })
    expect(await screen.findByText('Pessoa Um · atestado')).toBeTruthy()
    expect(screen.getByText('15/01/2027')).toBeTruthy()
    expect(screen.getByText('Cooperativa Nove · ligacao-perdida')).toBeTruthy()
    expect(screen.getByText(/14\/01.*segue aberto/)).toBeTruthy()
    expect(screen.getByText('Os 2 mais recentes de 3')).toBeTruthy()
  })
})

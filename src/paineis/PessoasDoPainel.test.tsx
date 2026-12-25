import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { FalhaDeLeitura } from '../dados/leituraDoMotor'
import type { LinhaComparada } from '../dados/useComparacao'
import { recorteDe } from '../dados/useRecorte'
import { estadoSemNumero, descricaoDoRecorte } from './dadosReais'
import { trilhasDe } from './pessoas'
import { Comparar, Dia, PessoasDoPainel } from './PessoasDoPainel'

afterEach(cleanup)

const PESSOAS = ['a', 'b', 'c', 'd', 'e'].map((chave) => ({ chave, rotulo: `Pessoa ${chave}`, departamento: null }))
const linha = (pessoa: string, troca: Partial<LinhaComparada> = {}): LinhaComparada => ({
  codigo: 'P07.E.01', nome: 'Peças gravadas', unidade: 'un', sentido: 'maior_melhor', pessoa, pessoaNome: `Pessoa ${pessoa}`, valor: 10, posicao: 1,
  grupo: 'empresa', grupoTamanho: 9, mediaGrupo: 8, melhorGrupo: 12, estado: 'com_dado', fonte: 'fast', geradoEm: '2027-01-15T13:00:00Z', ...troca,
})
const recorte = recorteDe(new URLSearchParams(''))
const ninguem = () => Promise.resolve<string[]>([])
const marcar = (chave: string) => fireEvent.click(screen.getByRole('checkbox', { name: `Pessoa ${chave}` }))

describe('comparação e linha do dia', () => {
  it('sem o banco dizer que pode (chave desligada), nada aparece', () => {
    const { container } = render(<PessoasDoPainel painel={10} recorte={recorte} ativo />)
    expect(container.textContent).toBe('')
  })

  it('compara de 2 a 4 pessoas, uma leitura por clique', async () => {
    const comparar = vi.fn(() => Promise.resolve([linha('a'), linha('b', { valor: 7, posicao: 2 })]))
    render(<Comparar painel={7} recorte={recorte} pessoas={PESSOAS} comparar={comparar} pendentes={ninguem} />)
    const botao = screen.getByRole<HTMLButtonElement>('button', { name: 'Comparar' })
    marcar('a')
    expect(botao.disabled).toBe(true)
    marcar('b')
    expect(comparar).not.toHaveBeenCalled()
    fireEvent.click(botao)
    await waitFor(() => expect(screen.getByRole('region', { name: 'Comparação: Peças gravadas' })).toBeTruthy())
    expect(comparar).toHaveBeenCalledWith(7, ['a', 'b'], 'este_mes', 'todas')
    marcar('c')
    marcar('d')
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Pessoa e' }).disabled).toBe(true)
    // Mudou a escolha: o resultado anterior some.
    expect(screen.queryByRole('region', { name: 'Comparação: Peças gravadas' })).toBeNull()
  })

  it('recusa do banco vira "sem acesso"', async () => {
    const comparar = vi.fn(() => Promise.reject(new FalhaDeLeitura('x', 'sem-permissao')))
    render(<Comparar painel={7} recorte={recorte} pessoas={PESSOAS} comparar={comparar} pendentes={ninguem} />)
    marcar('a')
    marcar('b')
    fireEvent.click(screen.getByRole('button', { name: 'Comparar' }))
    await waitFor(() => expect(screen.getByText('você não tem acesso a este conteúdo')).toBeTruthy())
  })

  it('linha do dia: sem trecho diz que não há, e não afirma nada sobre escala', async () => {
    const ler = vi.fn(() => Promise.resolve([]))
    render(<Dia recorte={recorteDe(new URLSearchParams('pessoa=a'))} pessoas={PESSOAS} ler={ler} pendentes={ninguem} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ver o dia' }))
    await waitFor(() => expect(screen.getByText('nenhuma fonte entregou trechos desse dia')).toBeTruthy())
    expect(screen.queryByText('escala não cadastrada')).toBeNull()
  })

  it('quem não assinou o termo é citado pelo nome, no dia e na comparação, sem parecer falta de dado', async () => {
    render(<Dia recorte={recorteDe(new URLSearchParams('pessoa=a'))} pessoas={PESSOAS} ler={() => Promise.resolve([])} pendentes={() => Promise.resolve(['a'])} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ver o dia' }))
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Termo de ciência pendente: Pessoa a.'))
    expect(screen.queryByText('nenhuma fonte entregou trechos desse dia')).toBeNull()
    cleanup()
    render(<Comparar painel={7} recorte={recorte} pessoas={PESSOAS} comparar={() => Promise.resolve([linha('a')])} pendentes={() => Promise.resolve(['b'])} />)
    marcar('a')
    marcar('b')
    fireEvent.click(screen.getByRole('button', { name: 'Comparar' }))
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Termo de ciência pendente: Pessoa b.'))
    expect(screen.queryByRole('region', { name: 'Comparação: Peças gravadas' })).toBeNull()
  })

  it('trechos na hora de São Paulo, por trilha', () => {
    const [trilha] = trilhasDe([{ trilha: 'Ponto', estado: 'ativo', inicio: '2027-01-15T11:00:00Z', fim: '2027-01-15T12:30:00Z', fonte: 'dp' }])
    expect(trilha?.trechos).toEqual([{ inicio: '08:00', fim: '09:30', estado: 'ativo' }])
  })
})

describe('estado sem número', () => {
  it('carregando, erro e sem acesso têm cara própria; sem banco vale o painel', () => {
    expect(estadoSemNumero('carregando', 'aguardando-implantacao', true)).toBe('carregando')
    expect(estadoSemNumero('erro', 'aguardando-implantacao', true)).toBe('erro')
    expect(estadoSemNumero('sem_permissao', 'aguardando-implantacao', true)).toBe('sem-permissao')
    expect(estadoSemNumero('sem_dado', 'aguardando-implantacao', true)).toBe('aguardando-implantacao')
    expect(estadoSemNumero('erro', 'aguardando-implantacao', false)).toBe('aguardando-implantacao')
  })

  it('a descrição do recorte nunca diz o total sem avisar do filtro', () => {
    expect(descricaoDoRecorte(recorteDe(new URLSearchParams('empresa=e1&setor=s1')), 7)).toBe('Só a empresa escolhida · Este mês · filtrado por departamento')
  })
})

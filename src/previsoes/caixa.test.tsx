import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { PrevisaoLida } from '../dados/usePrevisoes'
import { PrevisoesDoPainel } from './PrevisoesDoPainel'
import type { CaixaMinimo } from './useCaixaMinimo'

afterEach(cleanup)

const BASE: PrevisaoLida = {
  codigo: 'PRV-10', nome: 'Semana mais apertada do caixa', pergunta: 'Quando?', dono: 'Finance', dadoMinimo: 'saldo por conta', situacao: 'pronto',
  horizonte: 'semana-01', cenario: 'base', alvoFim: '2027-01-02', valor: 900, unidade: 'BRL', faixa: { minimo: 800, maximo: 1000 }, fato: 600, estimado: 300, meta: null,
  selo: 'estimativa-simples', metodo: 'm', mesesQueFaltam: null, explicacaoRef: null, dataPrevisao: '2026-12-26', valorAnterior: null, erroPct: null, medicoes: null,
  piorQueSimples: false, geradoEm: new Date().toISOString(),
}
const SEMANAS = [
  { ...BASE, horizonte: 'semana-02', alvoFim: '2027-01-09', valor: 400 },
  BASE,
  { ...BASE, horizonte: 'semana-03', alvoFim: '2027-01-16', valor: 200 },
  { ...BASE, horizonte: 'semana-03', cenario: 'pior', alvoFim: '2027-01-16', valor: 1 },
]
const CENARIOS = [
  { ...BASE, codigo: 'PRV-11', horizonte: 'atraso', valor: 150, alvoFim: '2027-01-16' },
  { ...BASE, codigo: 'PRV-11', horizonte: 'vendas-metade', valor: 700 },
]
const mostrar = (lista: PrevisaoLida[], minimo: CaixaMinimo, empresa = 'todas') =>
  render(
    <MemoryRouter>
      <PrevisoesDoPainel painel={4} empresa={empresa} ativo ler={() => Promise.resolve(lista)} lerMinimo={() => Promise.resolve(minimo)} />
    </MemoryRouter>,
  )
const semana = (h: string) => document.querySelector<HTMLElement>(`[data-semana="${h}"]`)!
const cenario = (h: string) => document.querySelector<HTMLElement>(`[data-cenario="${h}"]`)!.textContent!.replace(/\s/g, ' ')
const resumo = () => document.querySelector('[data-resumo-do-caixa]')?.textContent?.replace(/\s/g, ' ')

describe('caixa em 13 semanas', () => {
  it('mostra as semanas em ordem, marca a mais apertada e a que cruza o mínimo', async () => {
    mostrar(SEMANAS, 500)
    await waitFor(() => expect(resumo()).toBe('Cruza o mínimo de R$ 500,00 na semana até 09/01.'))
    expect([...document.querySelectorAll('[data-semana]')].map((e) => e.getAttribute('data-semana'))).toEqual(['semana-01', 'semana-02', 'semana-03'])
    expect(semana('semana-03').textContent).toContain('mais apertada')
    expect(semana('semana-02').textContent).toContain('abaixo do mínimo')
    expect(semana('semana-01').textContent).not.toContain('abaixo do mínimo')
  })

  it('a lista do celular traz as mesmas semanas e as mesmas marcas', async () => {
    mostrar(SEMANAS, 500)
    await waitFor(() => expect(resumo()).toBeTruthy())
    const linhas = [...document.querySelectorAll<HTMLElement>('[data-semana-em-lista]')]
    expect(linhas.map((l) => l.dataset.semanaEmLista)).toEqual(['semana-01', 'semana-02', 'semana-03'])
    expect(linhas[2]!.textContent).toContain('mais apertada')
    expect(linhas[1]!.textContent).toContain('abaixo do mínimo')
    expect(linhas[0]!.textContent).not.toContain('abaixo do mínimo')
  })

  it('sem mínimo definido, nenhuma semana é marcada e o dono é avisado', async () => {
    mostrar(SEMANAS, null)
    await screen.findByText(/Defina o caixa mínimo na administração/)
    expect(screen.queryByText('abaixo do mínimo')).toBeNull()
    expect(resumo()).toBeUndefined()
  })

  it('falha ao ler o mínimo não vira "não definido"; com uma empresa só, não compara', async () => {
    mostrar(SEMANAS, 'falha')
    await screen.findByText(/Não deu para ler o caixa mínimo/)
    cleanup()
    mostrar(SEMANAS, 500, 'empresa-um')
    await screen.findByText(/vale para todas as empresas juntas/)
    expect(screen.queryByText('abaixo do mínimo')).toBeNull()
  })

  it('cada choque responde quanto falta ou quanto sobra', async () => {
    mostrar(CENARIOS, 500)
    await waitFor(() => expect(cenario('atraso')).toContain('Cruza o mínimo: faltam R$ 350,00 na semana até 16/01.'))
    expect(cenario('vendas-metade')).toContain('Não cruza: folga de R$ 200,00.')
  })

  it('sem leitura do Fator X, o cartão comum diz o que falta', async () => {
    mostrar([{ ...BASE, situacao: 'aguardando_implantacao', horizonte: null, valor: null, faixa: null }], 500)
    await screen.findByText('aguardando implantação')
    expect(document.querySelector('table')).toBeNull()
  })
})

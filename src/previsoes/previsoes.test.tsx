import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { ConfiancaLida, PrevisaoLida } from '../dados/usePrevisoes'
import { PossoConfiar } from './PossoConfiar'
import { PrevisoesDoPainel } from './PrevisoesDoPainel'
import { horizonteEmPalavras, MARCA_DA_DIVISAO } from './textos'

afterEach(cleanup)

const VAZIA: PrevisaoLida = {
  codigo: 'PRV-08', nome: 'Previsão vazia', pergunta: 'Quando?', dono: 'Finance', dadoMinimo: 'título com vencimento', situacao: 'aguardando_implantacao',
  horizonte: null, cenario: null, alvoFim: null, valor: null, unidade: null, faixa: null, fato: null, estimado: null, meta: null, selo: null, metodo: null,
  mesesQueFaltam: null, explicacaoRef: null, dataPrevisao: null, valorAnterior: null, erroPct: null, medicoes: null, piorQueSimples: false, geradoEm: null,
}
const CHEIA: PrevisaoLida = {
  ...VAZIA, codigo: 'PRV-01', nome: 'Previsão cheia', situacao: 'pronto', horizonte: 'mes', cenario: 'base', alvoFim: '2027-01-31', valor: 120, unidade: 'pedidos',
  faixa: { minimo: 100, maximo: 150 }, fato: 80, estimado: 40, selo: 'estimativa-simples', metodo: 'm', erroPct: 9, medicoes: 6, geradoEm: new Date().toISOString(),
}
const mostrar = (lista: PrevisaoLida[] | null | Error, ativo = true) =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<PrevisoesDoPainel painel={2} empresa="todas" ativo={ativo} ler={() => (lista instanceof Error ? Promise.reject(lista) : Promise.resolve(lista))} />} />
        <Route path="/previsoes/confianca" element={<p>página de conferência</p>} />
      </Routes>
    </MemoryRouter>,
  )
const cartao = (codigo: string) => within(document.querySelector<HTMLElement>(`[data-codigo="${codigo}"]`)!)

describe('previsões do painel', () => {
  it('cada previsão diz o próprio estado; sem número, o que falta e nunca zero', async () => {
    mostrar([CHEIA, VAZIA, { ...VAZIA, codigo: 'PRV-10', situacao: 'historico_em_formacao', mesesQueFaltam: 2 }, { ...VAZIA, codigo: 'PRV-09', situacao: 'sem_dado' }])
    await screen.findByText('Previsão cheia')
    expect(cartao('PRV-01').getByText('120')).toBeTruthy()
    expect(cartao('PRV-01').getByText('9%')).toBeTruthy()
    expect(cartao('PRV-08').getByText('aguardando implantação')).toBeTruthy()
    expect(cartao('PRV-08').getByText('Precisa de: título com vencimento. Vem de Finance, pelo Fator X.')).toBeTruthy()
    expect(cartao('PRV-10').getByText('faltam 2 meses para ligar a estimativa')).toBeTruthy()
    expect(cartao('PRV-09').getByText('sem dado')).toBeTruthy()
    expect(screen.queryByText('0')).toBeNull()
  })

  it('outros prazos e cenários ficam no mesmo cartão', async () => {
    mostrar([CHEIA, { ...CHEIA, horizonte: '30d', valor: 77 }, { ...CHEIA, horizonte: 'semana-04', cenario: 'pior', valor: 55 }])
    await screen.findByText('Previsão cheia')
    expect(document.querySelectorAll('[data-codigo]')).toHaveLength(1)
    expect(cartao('PRV-01').getByText('30 dias')).toBeTruthy()
    expect(cartao('PRV-01').getByText('semana 4 · pior caso')).toBeTruthy()
  })

  it('com uma empresa escolhida, a previsão sobre orçamentos diz que a divisão é estimativa (Q65)', async () => {
    const render1 = (empresa: string) =>
      render(
        <MemoryRouter>
          <PrevisoesDoPainel painel={2} empresa={empresa} ativo ler={() => Promise.resolve([CHEIA, { ...CHEIA, codigo: 'PRV-08', nome: 'A receber' }])} />
        </MemoryRouter>,
      )
    render1('empresa-um')
    await screen.findByText('Previsão cheia')
    expect(cartao('PRV-01').getByText(/estimativa pelo histórico de cada cliente/)).toBeTruthy()
    expect(cartao('PRV-08').queryByText(/histórico de cada cliente/)).toBeNull()
    cleanup()
    render1('todas')
    await screen.findByText('Previsão cheia')
    expect(screen.queryByText(/histórico de cada cliente/)).toBeNull()
  })

  it('L14 - Marca "estimativa pelo histórico do cliente" ao dividir a previsão por empresa (Q65, Q90)', async () => {
    const render1 = (empresa: string) =>
      render(
        <MemoryRouter>
          <PrevisoesDoPainel
            painel={2}
            empresa={empresa}
            ativo
            ler={() => Promise.resolve([CHEIA, { ...CHEIA, codigo: 'PRV-05', nome: 'Outra de orçamento' }, { ...CHEIA, codigo: 'PRV-08', nome: 'A receber' }])}
          />
        </MemoryRouter>,
      )
    render1('empresa-um')
    await screen.findByText('Previsão cheia')
    expect(cartao('PRV-01').getByText(MARCA_DA_DIVISAO)).toBeTruthy()
    expect(cartao('PRV-05').getByText(MARCA_DA_DIVISAO)).toBeTruthy()
    expect(cartao('PRV-08').queryByText(MARCA_DA_DIVISAO)).toBeNull()
    cleanup()
    render1('todas')
    await screen.findByText('Previsão cheia')
    expect(screen.queryByText(MARCA_DA_DIVISAO)).toBeNull()
  })

  it('duas medições não bastam para dizer o acerto; previsão pior que a conta simples avisa', async () => {
    mostrar([{ ...CHEIA, medicoes: 2, piorQueSimples: true }])
    await screen.findByText('Previsão cheia')
    expect(screen.getByText('acerto ainda não medido')).toBeTruthy()
    expect(screen.getByText('pior que a conta simples')).toBeTruthy()
  })

  it('horas viram minutos no número, na faixa e nos outros prazos', async () => {
    mostrar([{ ...CHEIA, unidade: 'h', valor: 2, faixa: { minimo: 1, maximo: 3 }, fato: null, estimado: null }])
    await screen.findByText('Previsão cheia')
    expect(document.querySelector('[data-mais-provavel]')?.textContent).toMatch(/^2\s?h/)
  })

  it('banco sem o livro, painel sem previsão ou modo de exemplo: a seção não aparece', async () => {
    for (const [lista, ativo] of [[null, true], [[], true], [[CHEIA], false]] as const) {
      mostrar(lista as PrevisaoLida[] | null, ativo)
      await waitFor(() => expect(screen.queryByText('Previsões')).toBeNull())
      cleanup()
    }
  })

  it('leitura que falha diz que falhou', async () => {
    mostrar(new Error('caiu'))
    expect(await screen.findByText('não foi possível carregar')).toBeTruthy()
  })

  it('"posso confiar?" abre a página de conferência', async () => {
    mostrar([CHEIA])
    fireEvent.click(await screen.findByRole('button', { name: 'posso confiar?' }))
    expect(screen.getByText('página de conferência')).toBeTruthy()
  })
})

describe('posso confiar?', () => {
  const LINHA: ConfiancaLida = {
    codigo: 'PRV-01', nome: 'Linha medida', dono: 'Champions', dadoMinimo: 'pedido com data', diaCompromisso: 'dia 3 do mês', situacao: 'pronto', horizonte: 'mes', degrau: 'm3',
    medicoes: 6, erroPct: 9, viesPct: 6, faixaDentro: 5, faixaTotal: 6, ganhoSobreSimples: 0.8, piorQueSimples: false, mudanca7dPct: 2, faltaParaSubir: 'faltam 2 meses de dado',
  }
  const abrir = (lista: ConfiancaLida[] | null) => render(<MemoryRouter><PossoConfiar ler={() => Promise.resolve(lista)} /></MemoryRouter>)

  it('uma linha por previsão, em palavras', async () => {
    abrir([
      LINHA,
      { ...LINHA, codigo: 'PRV-02', nome: 'Pior', ganhoSobreSimples: 1.2, piorQueSimples: true, viesPct: -4 },
      { ...LINHA, codigo: 'PRV-03', nome: 'Nova', situacao: 'historico_em_formacao', medicoes: 2 },
      { ...LINHA, codigo: 'PRV-04', nome: 'Sem fonte', situacao: 'aguardando_implantacao', horizonte: null, degrau: null, faltaParaSubir: null },
    ])
    await screen.findByText('Linha medida')
    const linha = cartao('PRV-01')
    for (const texto of ['9%', 'prevê 6% a mais', 'acertou 5 de 6', 'erra 20% menos', '3 meses', 'faltam 2 meses de dado']) expect(linha.getByText(texto)).toBeTruthy()
    expect(cartao('PRV-02').getByText('pior que a conta simples: volta um degrau')).toBeTruthy()
    expect(cartao('PRV-02').getByText('prevê 4% a menos')).toBeTruthy()
    expect(cartao('PRV-03').getByText('acerto ainda não medido')).toBeTruthy()
    expect(cartao('PRV-03').queryByText('9%')).toBeNull()
    expect(cartao('PRV-04').getByText('precisa de: pedido com data (Champions)')).toBeTruthy()
  })

  it('banco sem o livro diz isso', async () => {
    abrir(null)
    expect(await screen.findByText('O livro de previsões ainda não foi publicado no banco.')).toBeTruthy()
  })
})

it('prazos em palavras', () => {
  expect(['mes', '30d', 'semana-13', 'trimestre'].map((h) => horizonteEmPalavras(h))).toEqual(['mês', '30 dias', 'semana 13', 'trimestre'])
})

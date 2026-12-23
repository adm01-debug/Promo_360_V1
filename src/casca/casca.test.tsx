import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import { PaginaPainel } from '../paineis/PaginaPainel'
import { PAINEIS } from '../paineis/fichas'
import { Casca } from './Casca'

const acesso: Acesso = {
  etapa: 'autenticado',
  usuario: { id: 'u1', email: 'pessoa@exemplo.com' },
  sessaoExpirada: false,
  erro: null,
  sair: async () => {},
  conferirDeNovo: async () => {},
}

function abrir(rota: string) {
  render(
    <ContextoDeAcesso.Provider value={acesso}>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route element={<Casca />}>
            <Route path="painel/:slug" element={<PaginaPainel />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

describe('casca do painel', () => {
  afterEach(cleanup)

  it('mostra os 13 painéis na ordem, só "Todas as empresas" e o período "Este mês"', () => {
    abrir('/painel/visao-geral')
    const itens = within(screen.getByRole('navigation', { name: 'Painéis' })).getAllByRole('link')
    expect(itens.map((a) => a.getAttribute('href'))).toEqual(PAINEIS.map((p) => `/painel/${p.slug}`))

    const empresa = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Empresa' })
    expect([...empresa.options].map((o) => o.text)).toEqual(['Todas as empresas'])
    const periodo = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Período' })
    expect(periodo.selectedOptions[0]?.text).toBe('Este mês')
    expect(screen.getByRole('button', { name: 'Sair' })).toBeTruthy()
  })

  it('renderiza o painel a partir da ficha, com todo número em "sem dado"', async () => {
    abrir('/painel/sistemas')
    expect(await screen.findByRole('heading', { level: 1, name: 'Sistemas' })).toBeTruthy()
    expect(screen.getByText('liga em parte')).toBeTruthy()

    const entrada = screen.getByRole('heading', { name: 'Números de entrada' }).parentElement!.parentElement!
    const cartoes = within(entrada).getAllByRole('heading', { level: 3 })
    expect(cartoes).toHaveLength(6)
    expect(within(entrada).getAllByText('sem dado')).toHaveLength(6)
    expect(within(entrada).getAllByText(/Fonte: ainda não ligada/)).toHaveLength(6)
    expect(screen.getByRole('heading', { name: 'Alertas previstos' })).toBeTruthy()
  })

  it('endereço de painel desconhecido não abre ficha nenhuma', () => {
    abrir('/painel/nao-existe')
    expect(screen.getByText('Painel não encontrado.')).toBeTruthy()
  })
})

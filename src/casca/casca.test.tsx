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

function abrir(rota: string, valor: Acesso = acesso) {
  return render(
    <ContextoDeAcesso.Provider value={valor}>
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
  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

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

  it('é fundo + barra lateral + topo + conteúdo, e o conteúdo vem em cartões do sistema de design', async () => {
    const { container } = abrir('/painel/sistemas')
    expect(await screen.findByRole('heading', { level: 1, name: 'Sistemas' })).toBeTruthy()
    expect(container.querySelector('[data-fundo]')).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Painéis' })).toBeTruthy()
    expect(container.querySelector('header [role="search"]')).toBeTruthy()
    const principal = screen.getByRole('main')
    expect(principal.querySelectorAll('[data-superficie]').length).toBeGreaterThan(5)
    expect(principal.querySelector('.cartao')).toBeNull()
    expect(screen.getByText('liga em parte')).toBeTruthy()
  })

  it('renderiza o painel a partir da ficha, com todo número em cinza', async () => {
    const { container } = abrir('/painel/sistemas')
    expect(await screen.findByRole('heading', { level: 1, name: 'Sistemas' })).toBeTruthy()
    const cartoes = [...container.querySelectorAll('[data-cartao-numero]')]
    expect(cartoes).toHaveLength(5)
    for (const cartao of cartoes) {
      expect(cartao.querySelector('[data-vazio="aguardando-implantacao"]')).toBeTruthy()
      expect(cartao.textContent).toMatch(/fonte ainda não ligada/)
    }
    expect(screen.getByRole('heading', { name: 'Alertas previstos' })).toBeTruthy()
  })

  it('mostra o erro de acesso acima do conteúdo', () => {
    abrir('/painel/visao-geral', { ...acesso, erro: 'não foi possível conferir a sessão' })
    expect(screen.getByRole('alert').textContent).toContain('não foi possível conferir a sessão')
  })
})

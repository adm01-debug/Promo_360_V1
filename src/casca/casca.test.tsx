import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import { leitorCom, TUDO_LIBERADO } from '../auth/teste/permissoes'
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
  permissoes: TUDO_LIBERADO,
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
      expect(cartao.textContent).toMatch(/fonte: aguardando implantação/)
    }
    expect(screen.getByRole('heading', { name: 'Alertas previstos' })).toBeTruthy()
  })

  it('mostra o erro de acesso acima do conteúdo', () => {
    abrir('/painel/visao-geral', { ...acesso, erro: 'não foi possível conferir a sessão' })
    expect(screen.getByRole('alert').textContent).toContain('não foi possível conferir a sessão')
  })

  it('o menu mostra só o que o dono liberou: leitor com Gravação e Sistemas não vê os outros nem a Administração', () => {
    abrir('/painel/gravacao', { ...acesso, permissoes: leitorCom(7, 13) })
    const menu = within(screen.getByRole('navigation', { name: 'Painéis' }))
    expect(menu.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/painel/gravacao', '/painel/sistemas'])
    expect(screen.queryByRole('link', { name: /Administração/ })).toBeNull()
  })

  it('sem a leitura das permissões no contexto, ou com erro na leitura, o menu não mostra painel nenhum', () => {
    abrir('/painel/gravacao', { ...acesso, permissoes: undefined })
    expect(within(screen.getByRole('navigation', { name: 'Painéis' })).queryAllByRole('link')).toHaveLength(0)
    expect(screen.queryByRole('link', { name: /Administração/ })).toBeNull()
    cleanup()
    abrir('/painel/gravacao', { ...acesso, permissoes: { ...TUDO_LIBERADO, situacao: 'erro' } })
    expect(within(screen.getByRole('navigation', { name: 'Painéis' })).queryAllByRole('link')).toHaveLength(0)
  })

  it('o atalho do catálogo de componentes aparece só para o perfil desenvolvedor', () => {
    abrir('/painel/sistemas', acesso)
    expect(screen.queryByRole('link', { name: /Componentes/ })).toBeNull()
    cleanup()
    const dev = { perfil: 'dev' as const, paineis: [13], dadosSensiveis: [], podeAdministrar: true, ativo: true }
    abrir('/painel/sistemas', { ...acesso, permissoes: { situacao: 'pronto', permissoes: dev } })
    expect(screen.getByRole('link', { name: /Componentes/ })).toBeTruthy()
  })
})

describe('recorte ao trocar de painel', () => {
  it('o período escolhido vai junto e o seletor continua nele; departamento e pessoa também', async () => {
    abrir('/painel/visao-geral?periodo=este-trimestre&setor=vendas')
    await screen.findByRole('heading', { level: 1, name: 'Visão geral' })
    const link = within(screen.getByRole('navigation', { name: 'Painéis' })).getByRole('link', { name: /^Comercial/ })
    expect(link.getAttribute('href')).toBe('/painel/comercial?periodo=este-trimestre&setor=vendas&nivel=departamento')
    fireEvent.click(link)
    await screen.findByRole('heading', { level: 1, name: 'Comercial' })
    expect((screen.getByRole('combobox', { name: 'Período' }) as HTMLSelectElement).value).toBe('este-trimestre')
  })
})

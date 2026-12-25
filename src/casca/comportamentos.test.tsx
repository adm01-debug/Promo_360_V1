// O que a casca faz com teclado, clique fora e tela quebrada.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, NavLink, Route, Routes } from 'react-router-dom'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import { TUDO_LIBERADO } from '../auth/teste/permissoes'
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

let quebra = false
function Tela() {
  if (quebra) throw new Error('de propósito')
  return (
    <>
      <p>tela de pé</p>
      <NavLink to="/outra">ir</NavLink>
    </>
  )
}

const abrir = (valor: Acesso = acesso) =>
  render(
    <ContextoDeAcesso.Provider value={valor}>
      <MemoryRouter initialEntries={['/painel/comercial']}>
        <Routes>
          <Route element={<Casca />}>
            <Route path="*" element={<Tela />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )

afterEach(() => {
  cleanup()
  quebra = false
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('casca: comportamentos', () => {
  it('a primeira parada do teclado é "Pular para o conteúdo", que aponta para o conteúdo', () => {
    const { container } = abrir()
    const primeiro = container.querySelector<HTMLElement>('a[href], button, select, input')
    expect(primeiro?.textContent).toBe('Pular para o conteúdo')
    expect(primeiro?.getAttribute('href')).toBe('#conteudo')
    const principal = screen.getByRole('main')
    expect(principal.id).toBe('conteudo')
    expect(principal.tabIndex).toBe(-1)
  })

  describe('quadro de alertas', () => {
    const quadro = () => screen.queryByRole('region', { name: 'Alertas' })
    const sino = () => screen.getByRole('button', { name: 'Alertas' })

    it('fecha com Esc em qualquer lugar e devolve o foco ao sino', () => {
      abrir()
      fireEvent.click(sino())
      expect(quadro()).toBeTruthy()
      fireEvent.keyDown(document.body, { key: 'Escape' })
      expect(quadro()).toBeNull()
      expect(document.activeElement).toBe(sino())
    })

    it('fecha com clique fora, e não com clique dentro', () => {
      abrir()
      fireEvent.click(sino())
      fireEvent.pointerDown(quadro()!)
      expect(quadro()).toBeTruthy()
      fireEvent.pointerDown(screen.getByText('tela de pé'))
      expect(quadro()).toBeNull()
    })

    it('fecha ao trocar de página', () => {
      abrir()
      fireEvent.click(sino())
      fireEvent.click(screen.getByRole('link', { name: 'ir' }))
      expect(quadro()).toBeNull()
    })
  })

  it('busca sem resultado avisa, mantém o foco no campo e o aviso some ao digitar', () => {
    abrir()
    const campo = screen.getByRole('combobox', { name: 'Ir para o painel' })
    campo.focus()
    fireEvent.change(campo, { target: { value: 'xyz' } })
    fireEvent.submit(campo.closest('form')!)
    const aviso = screen.getByText('Nenhum painel com esse nome.')
    expect(aviso.getAttribute('role')).toBe('status')
    expect(campo.getAttribute('aria-describedby')).toBe(aviso.id)
    expect(document.activeElement).toBe(campo)
    fireEvent.change(campo, { target: { value: 'xy' } })
    expect(screen.queryByText('Nenhum painel com esse nome.')).toBeNull()
  })

  it('tela que quebra mostra o erro padrão; o menu continua e "Tentar de novo" redesenha', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    quebra = true
    abrir()
    expect(screen.getByRole('heading', { level: 1, name: 'não foi possível carregar' })).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Painéis' })).toBeTruthy()
    quebra = false
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(screen.getByText('tela de pé')).toBeTruthy()
  })

  it('erro nas permissões: o menu oferece ler de novo', () => {
    const recarregar = vi.fn()
    abrir({ ...acesso, permissoes: { situacao: 'erro' } as Acesso['permissoes'], recarregarPermissoes: recarregar })
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Painéis' })).getByRole('button', { name: 'Tentar de novo' }))
    expect(recarregar).toHaveBeenCalledTimes(1)
  })

  it('nenhum painel liberado: o menu explica', () => {
    abrir({ ...acesso, permissoes: { ...TUDO_LIBERADO, permissoes: { ...TUDO_LIBERADO!.permissoes!, paineis: [] } } as Acesso['permissoes'] })
    expect(screen.getByText('Nenhum painel liberado')).toBeTruthy()
  })
})

import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import { TUDO_LIBERADO } from '../auth/teste/permissoes'
import * as fonte from '../dados/fonteDasFichas'
import { PaginaPainel } from './PaginaPainel'

const acesso: Acesso = {
  etapa: 'autenticado',
  usuario: { id: 'u1', email: 'pessoa@exemplo.com' },
  sessaoExpirada: false,
  erro: null,
  sair: async () => {},
  conferirDeNovo: async () => {},
  permissoes: TUDO_LIBERADO,
}

function abrir(rota: string) {
  return render(
    <ContextoDeAcesso.Provider value={acesso}>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route path="painel/:slug" element={<PaginaPainel />} />
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

describe('estados da página do painel', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('sem a ficha (pacote de produção): nome do painel e "aguardando implantação", sem nenhum texto de ficha', async () => {
    vi.spyOn(fonte, 'obterFicha').mockResolvedValue({ estado: 'aguardando implantação' })
    const { container } = abrir('/painel/gravacao')
    expect(await screen.findByRole('heading', { level: 1, name: 'Gravação' })).toBeTruthy()
    expect(screen.getByText('aguardando implantação')).toBeTruthy()
    expect(container.querySelector('[data-vazio="aguardando-implantacao"]')).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Números de entrada' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Alertas previstos' })).toBeNull()
    expect(container.querySelector('[data-cartao-numero]')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('carregando: esqueleto com o nome do painel para leitor de tela', () => {
    vi.spyOn(fonte, 'obterFicha').mockReturnValue(new Promise(() => {}))
    const { container } = abrir('/painel/gravacao')
    expect(container.querySelector('[data-vazio="carregando"]')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('painel Gravação')
  })

  it('erro: mostra o motivo e "tentar de novo" pede a ficha outra vez', async () => {
    const obter = vi.spyOn(fonte, 'obterFicha').mockRejectedValue(new Error('sem resposta do banco'))
    abrir('/painel/gravacao')
    const alerta = await screen.findByRole('alert')
    expect(alerta.textContent).toContain('Não foi possível abrir o painel Gravação')
    expect(alerta.textContent).toContain('sem resposta do banco')
    expect(obter).toHaveBeenCalledTimes(1)

    obter.mockResolvedValue({ estado: 'aguardando implantação' })
    fireEvent.click(screen.getByRole('button', { name: 'tentar de novo' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Gravação' })).toBeTruthy()
    expect(obter).toHaveBeenCalledTimes(2)
  })
})

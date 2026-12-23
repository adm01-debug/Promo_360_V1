import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import * as fonte from '../dados/fonteDasFichas'
import { PaginaPainel } from './PaginaPainel'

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
          <Route path="painel/:slug" element={<PaginaPainel />} />
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

describe('página do painel sem a ficha (pacote de produção, porta do banco ainda não publicada)', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('mostra o nome do painel e "aguardando implantação", sem nenhum texto de ficha', async () => {
    vi.spyOn(fonte, 'obterFicha').mockResolvedValue({ estado: 'aguardando implantação' })
    abrir('/painel/gravacao')
    expect(await screen.findByRole('heading', { level: 1, name: 'Gravação' })).toBeTruthy()
    expect(screen.getByText('aguardando implantação')).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Números de entrada' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Alertas previstos' })).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('mostra o erro quando a origem da ficha falha', async () => {
    vi.spyOn(fonte, 'obterFicha').mockRejectedValue(new Error('sem permissão'))
    abrir('/painel/gravacao')
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível abrir o painel Gravação: sem permissão.')
  })
})

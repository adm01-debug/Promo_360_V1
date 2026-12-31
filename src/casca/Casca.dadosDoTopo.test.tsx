import { render, screen, cleanup, waitFor } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { Casca } from './Casca'
import { PaginaPainel } from '../paineis/PaginaPainel'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import { TUDO_LIBERADO, leitorCom } from '../auth/teste/permissoes'
import { definirModoDeExemplo } from '../exemplo/modo'
import type { EstadoDasPermissoes } from '../auth/permissoes'

const mockOpcoes = vi.hoisted(() => vi.fn())
const mockSaude = vi.hoisted(() => vi.fn())
const mockAtencao = vi.hoisted(() => vi.fn())

vi.mock('../dados/leituraDoMotor', async (o) => ({
  ...(await o<typeof import('../dados/leituraDoMotor')>()),
  temBanco: true,
}))
vi.mock('../dados/useFiltros', async (o) => ({
  ...(await o<typeof import('../dados/useFiltros')>()),
  useOpcoes: mockOpcoes,
}))
vi.mock('../dados/useSaudeFontes', async (o) => ({
  ...(await o<typeof import('../dados/useSaudeFontes')>()),
  useSaudeFontes: mockSaude,
}))
vi.mock('../dados/useAtencao', async (o) => ({
  ...(await o<typeof import('../dados/useAtencao')>()),
  useAtencao: mockAtencao,
}))
vi.mock('../dados/useEnderecos', () => ({ useEnderecos: () => [] }))

function fonte(estado: string, extra: Record<string, unknown> = {}) {
  return {
    fonte: 'champions',
    nome: 'Champions',
    estagio: 'producao',
    critica: false,
    estado,
    ultimoSinalDeVida: null,
    ultimoMovimento: null,
    ultimaColetaOk: null,
    ultimoDadoEm: null,
    falhasSeguidas: 0,
    idadeDoDadoS: null,
    idadeMedianaDoDiaS: null,
    idadePiorDoDiaS: null,
    desvioDeRelogioS: null,
    rotinaParada: false,
    atualizadoEm: '2026-12-31T16:00:00Z',
    ...extra,
  }
}

const acesso = (permissoes: EstadoDasPermissoes): Acesso => ({
  etapa: 'autenticado',
  usuario: { id: 'u1', email: 'pessoa@exemplo.com' },
  sessaoExpirada: false,
  erro: null,
  sair: async () => {},
  conferirDeNovo: async () => {},
  permissoes,
})

function abrir(permissoes: EstadoDasPermissoes = TUDO_LIBERADO) {
  return render(
    <ContextoDeAcesso.Provider value={acesso(permissoes)}>
      <MemoryRouter initialEntries={['/painel/visao-geral']}>
        <Routes>
          <Route element={<Casca />}>
            <Route path="painel/:slug" element={<PaginaPainel />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

beforeEach(() => {
  mockAtencao.mockReturnValue({ situacao: 'carregando', dados: { itens: [], mais: 0, motor: null }, lidoEm: null, recarregar: vi.fn() })
  mockOpcoes.mockImplementation((painel: number | null, filtros: readonly string[]) => ({
    dados: painel === 1 && filtros.includes('empresa')
      ? { empresa: [{ chave: 'e1', rotulo: 'Empresa A', departamento: null }] }
      : {},
    situacao: painel === null ? 'sem_permissao' : 'pronto',
    lidoEm: new Date(),
    recarregar: vi.fn(),
  }))
  mockSaude.mockReturnValue({
    situacao: 'pronto',
    fontes: [fonte('viva_sem_movimento', { ultimoDadoEm: '2026-12-31T16:04:10Z' })],
    lidoEm: new Date(),
    recarregar: vi.fn(),
  })
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  definirModoDeExemplo(false)
  localStorage.clear()
  delete document.documentElement.dataset.tema
  delete document.documentElement.dataset.vidro
})

describe('Casca entrega ao Topo as empresas e a hora da última coleta', () => {
  it('com banco e permissão no painel 1, o seletor mostra as empresas e o painel 13 traz a hora', async () => {
    const { container } = abrir()
    await waitFor(() => expect(screen.getByRole('combobox', { name: /empresa/i })).toBeDefined())
    const seletor = screen.getByRole('combobox', { name: /empresa/i })
    expect(seletor.textContent).toContain('Empresa A')
    expect(screen.queryByText('empresas emissoras: aguardando implantação')).toBeNull()
    expect(container.querySelector('[data-ultima-atualizacao]')?.textContent).toContain('atualizado')
    expect(mockOpcoes).toHaveBeenCalledWith(1, ['empresa'], {})
    expect(mockSaude).toHaveBeenCalledWith(true)
  })

  it('sem empresas e sem dado coletado, o Topo mostra o estado de espera', async () => {
    mockOpcoes.mockImplementation((painel: number | null) => ({
      dados: {},
      situacao: painel === null ? 'sem_permissao' : 'pronto',
      lidoEm: new Date(),
      recarregar: vi.fn(),
    }))
    mockSaude.mockReturnValue({
      situacao: 'pronto',
      fontes: [fonte('aguardando_implantacao')],
      lidoEm: new Date(),
      recarregar: vi.fn(),
    })
    const { container } = abrir()
    await waitFor(() => expect(screen.getByText('empresas emissoras: aguardando implantação')).toBeDefined())
    expect(container.querySelector('[data-ultima-atualizacao]')?.textContent).toContain('dados: aguardando implantação')
  })

  it('sem permissão nos painéis 1 e 13, a Moldura não consulta as fontes', async () => {
    abrir(leitorCom(7))
    await waitFor(() => expect(mockOpcoes).toHaveBeenCalledWith(null, ['empresa'], {}))
    expect(mockSaude).toHaveBeenCalledWith(false)
  })

  it('no modo exemplo, a Moldura não consulta o banco', async () => {
    definirModoDeExemplo(true)
    abrir()
    await waitFor(() => expect(mockOpcoes).toHaveBeenCalledWith(null, ['empresa'], {}))
    expect(mockSaude).toHaveBeenCalledWith(false)
  })
})

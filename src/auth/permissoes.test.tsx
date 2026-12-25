import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { registrarAcesso } from '../dados/registroDeAcesso'
import { usePermissoes } from '../dados/usePermissoes'
import { PAINEIS } from '../paineis/fichas'
import type { Usuario } from './acesso'
import { ContextoDeAcesso, type Acesso } from './contexto'
import { PaginaInicial } from './PaginaInicial'
import {
  ehDev,
  ehMaster,
  podeAdministrar,
  podeVerDadoSensivel,
  podeVerPainel,
  SEM_PERMISSOES,
  type EstadoDasPermissoes,
  type Permissoes,
} from './permissoes'
import { RotaProtegida } from './RotaProtegida'

vi.mock('../dados/registroDeAcesso', () => ({ registrarAcesso: vi.fn(async () => {}) }))

const TODOS = PAINEIS.map((p) => p.n)
const LEITOR: Permissoes = { perfil: 'leitor', paineis: [7, 13], dadosSensiveis: [], podeAdministrar: false, ativo: true }
const MASTER: Permissoes = { perfil: 'master', paineis: TODOS, dadosSensiveis: ['margem'], podeAdministrar: true, ativo: true }
const DEV: Permissoes = { perfil: 'dev', paineis: [13], dadosSensiveis: [], podeAdministrar: true, ativo: true }
const COORDENADOR: Permissoes = { perfil: 'leitor', paineis: [2, 3], dadosSensiveis: ['margem'], podeAdministrar: false, ativo: true }

const usuarioCom = (permissoes: Permissoes): Usuario => ({ id: 'u1', email: 'pessoa@exemplo.com', permissoes })
const menuDe = (usuario: Usuario | null) => PAINEIS.filter((p) => podeVerPainel(usuario, p)).map((p) => p.nome)

describe('o que a tela mostra a cada permissão', () => {
  it('permissões {7, 13} geram menu com 2 painéis e sem Administração', () => {
    const usuario = usuarioCom(LEITOR)
    expect(menuDe(usuario)).toEqual(['Gravação', 'Sistemas'])
    expect(ehMaster(usuario)).toBe(false)
    expect(podeAdministrar(LEITOR)).toBe(false)
  })

  it('o dono vê os 13 painéis e a Administração; o desenvolvedor vê Sistemas e a Administração', () => {
    expect(menuDe(usuarioCom(MASTER))).toHaveLength(13)
    expect(ehMaster(usuarioCom(MASTER))).toBe(true)
    expect(menuDe(usuarioCom(DEV))).toEqual(['Sistemas'])
    expect(ehMaster(usuarioCom(DEV))).toBe(true)
  })

  it('Rentabilidade e margem só aparecem a quem o banco liberou', () => {
    expect(podeVerPainel(LEITOR, 3)).toBe(false)
    expect(podeVerPainel(COORDENADOR, 3)).toBe(true)
    expect(podeVerDadoSensivel(COORDENADOR, 'margem')).toBe(true)
    expect(podeVerDadoSensivel(LEITOR, 'margem')).toBe(false)
    expect(podeVerDadoSensivel(DEV, 'margem')).toBe(false)
  })

  it('sem usuário, sem leitura ou com a conta desativada, nada aparece', () => {
    expect(menuDe(null)).toEqual([])
    expect(menuDe(usuarioCom(SEM_PERMISSOES))).toEqual([])
    expect(menuDe(usuarioCom({ ...MASTER, ativo: false }))).toEqual([])
    expect(podeAdministrar({ ...MASTER, ativo: false })).toBe(false)
    expect(podeVerDadoSensivel(null, 'margem')).toBe(false)
  })

  it('ehDev: só o perfil desenvolvedor com a conta ativa', () => {
    expect(ehDev(DEV)).toBe(true)
    expect(ehDev(usuarioCom(DEV))).toBe(true)
    expect(ehDev(MASTER)).toBe(false)
    expect(ehDev(LEITOR)).toBe(false)
    expect(ehDev({ ...DEV, ativo: false })).toBe(false)
    expect(ehDev(null)).toBe(false)
  })

  it('usuário sem permissões lidas não vê nada (não existe "sem recorte")', () => {
    const semLeitura: Usuario = { id: 'u1', email: 'pessoa@exemplo.com' }
    expect(menuDe(semLeitura)).toEqual([])
    expect(ehMaster(semLeitura)).toBe(false)
    expect(podeAdministrar(semLeitura)).toBe(false)
  })
})

function abrir(rota: string, leitura: EstadoDasPermissoes | undefined, recarregarPermissoes = () => {}) {
  const acesso: Acesso = {
    etapa: 'autenticado',
    usuario: { id: 'u1', email: 'pessoa@exemplo.com', permissoes: leitura?.permissoes },
    sessaoExpirada: false,
    erro: null,
    sair: async () => {},
    conferirDeNovo: async () => {},
    permissoes: leitura,
    recarregarPermissoes,
  }
  render(
    <ContextoDeAcesso.Provider value={acesso}>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route element={<RotaProtegida />}>
            <Route index element={<PaginaInicial />} />
            <Route path="painel/:slug" element={<RotaProtegida painel="da-rota" />}>
              <Route index element={<p>painel aberto</p>} />
            </Route>
            <Route element={<RotaProtegida exigeAdministracao />}>
              <Route path="administracao" element={<p>administração aberta</p>} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}
const pronto = (permissoes: Permissoes): EstadoDasPermissoes => ({ situacao: 'pronto', permissoes })

describe('RotaProtegida com as permissões do banco', () => {
  beforeEach(() => vi.mocked(registrarAcesso).mockClear())
  afterEach(cleanup)

  it('/painel/rentabilidade sem permissão mostra "sem permissão" e registra o acesso negado', () => {
    abrir('/painel/rentabilidade', pronto(LEITOR))
    expect(screen.getByText(/você não tem acesso a este conteúdo/)).toBeTruthy()
    expect(screen.queryByText('painel aberto')).toBeNull()
    expect(screen.queryByText(/Rentabilidade|margem/i)).toBeNull()
    expect(registrarAcesso).toHaveBeenCalledTimes(1)
    expect(registrarAcesso).toHaveBeenCalledWith('negado', 3)
  })

  it('painel liberado abre e registra painel_aberto', () => {
    abrir('/painel/gravacao', pronto(LEITOR))
    expect(screen.getByText('painel aberto')).toBeTruthy()
    expect(registrarAcesso).toHaveBeenCalledWith('painel_aberto', 7)
  })

  it('erro na consulta não abre nenhum painel nem a administração, e oferece tentar de novo', () => {
    const recarregar = vi.fn()
    for (const painel of PAINEIS) {
      abrir(`/painel/${painel.slug}`, { situacao: 'erro', permissoes: SEM_PERMISSOES }, recarregar)
      expect(screen.queryByText('painel aberto')).toBeNull()
      expect(screen.getByRole('alert')).toBeTruthy()
      cleanup()
    }
    abrir('/administracao', { situacao: 'erro', permissoes: SEM_PERMISSOES }, recarregar)
    expect(screen.queryByText('administração aberta')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(recarregar).toHaveBeenCalledTimes(1)
    expect(registrarAcesso).not.toHaveBeenCalled()
  })

  it('enquanto carrega, ou sem a leitura no contexto, nada abre', () => {
    abrir('/painel/gravacao', { situacao: 'carregando', permissoes: SEM_PERMISSOES })
    expect(screen.getByRole('status')).toBeTruthy()
    expect(screen.queryByText('painel aberto')).toBeNull()
    cleanup()
    abrir('/painel/gravacao', undefined)
    expect(screen.queryByText('painel aberto')).toBeNull()
    expect(registrarAcesso).not.toHaveBeenCalled()
  })

  it('administração: fechada para o leitor (com registro), aberta para o dono e para o desenvolvedor', () => {
    abrir('/administracao', pronto(LEITOR))
    expect(screen.queryByText('administração aberta')).toBeNull()
    expect(registrarAcesso).toHaveBeenCalledWith('negado', undefined)
    cleanup()
    abrir('/administracao', pronto(MASTER))
    expect(screen.getByText('administração aberta')).toBeTruthy()
    expect(registrarAcesso).toHaveBeenCalledWith('administracao_aberta', undefined)
    cleanup()
    abrir('/administracao', pronto(DEV))
    expect(screen.getByText('administração aberta')).toBeTruthy()
  })

  it('a página inicial abre o primeiro painel liberado, sem registrar acesso negado', () => {
    abrir('/', pronto(LEITOR))
    expect(screen.getByText('painel aberto')).toBeTruthy()
    expect(registrarAcesso).toHaveBeenCalledTimes(1)
    expect(registrarAcesso).toHaveBeenCalledWith('painel_aberto', 7)
    cleanup()
    abrir('/', pronto({ ...LEITOR, paineis: [] }))
    expect(screen.getByText(/nenhum painel foi liberado/)).toBeTruthy()
  })
})

describe('usePermissoes', () => {
  it('nada liberado enquanto carrega; depois entrega o que o banco respondeu', async () => {
    const ler = vi.fn(async () => LEITOR)
    const { result } = renderHook(() => usePermissoes('u1', undefined, ler))
    expect(result.current.situacao).toBe('carregando')
    expect(result.current.permissoes).toBe(SEM_PERMISSOES)
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    expect(result.current.permissoes).toEqual(LEITOR)
  })

  it('falha na leitura mantém tudo fechado; tentar de novo lê outra vez', async () => {
    const ler = vi.fn<() => Promise<Permissoes>>().mockRejectedValueOnce(new Error('sem rede')).mockResolvedValue(MASTER)
    const { result } = renderHook(() => usePermissoes('u1', undefined, ler))
    await waitFor(() => expect(result.current.situacao).toBe('erro'))
    expect(result.current.permissoes).toBe(SEM_PERMISSOES)
    act(() => result.current.recarregar())
    expect(result.current.situacao).toBe('carregando')
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    expect(ler).toHaveBeenCalledTimes(2)
  })

  it('trocar de usuário ou sair descarta a leitura anterior na hora', async () => {
    const ler = vi.fn(async () => MASTER)
    const { result, rerender } = renderHook(({ id }: { id: string | null }) => usePermissoes(id, undefined, ler), {
      initialProps: { id: 'u1' as string | null },
    })
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    rerender({ id: 'u2' })
    expect(result.current.permissoes).toBe(SEM_PERMISSOES)
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    rerender({ id: null })
    expect(result.current.permissoes).toBe(SEM_PERMISSOES)
    expect(result.current.situacao).toBe('carregando')
  })
})

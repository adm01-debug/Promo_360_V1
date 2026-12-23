import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { comAvisoDeSessaoPerdida, definirAoPerderSessao } from '../dados/cliente'
import { pedirTrocaDoAutenticador } from '../dados/trocaDeAutenticador'
import type { Etapa } from './acesso'
import { ContextoDeAcesso, type Acesso } from './contexto'
import { Entrar } from './Entrar'
import { vigiarInatividade } from './inatividade'
import { PerdiAutenticador } from './PerdiAutenticador'
import { RotaProtegida } from './RotaProtegida'

vi.mock('../dados/trocaDeAutenticador', () => ({ pedirTrocaDoAutenticador: vi.fn(async () => {}) }))
// A tela de entrada só mostra o formulário com o ambiente configurado: um cliente de mentira basta.
vi.mock('../dados/cliente', async (original) => ({
  ...(await original<typeof import('../dados/cliente')>()),
  supabase: { auth: {} },
}))

function acesso(etapa: Etapa, extra: Partial<Acesso> = {}): Acesso {
  return {
    etapa,
    usuario: etapa === 'sem_sessao' ? null : { id: 'u1', email: 'pessoa@exemplo.com' },
    sessaoExpirada: false,
    erro: null,
    sair: async () => {},
    conferirDeNovo: async () => {},
    ...extra,
  }
}

function Onde() {
  const local = useLocation()
  return <p>{`de=${(local.state as { de?: string } | null)?.de ?? ''}`}</p>
}

function montar(valor: Acesso, rota: string) {
  render(
    <ContextoDeAcesso.Provider value={valor}>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route
            path="/entrar"
            element={
              <>
                <Entrar />
                <Onde />
              </>
            }
          />
          <Route path="/entrar/perdi-o-autenticador" element={<PerdiAutenticador />} />
          <Route element={<RotaProtegida />}>
            <Route path="/painel/:slug" element={<p>painel aberto</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

describe('autenticador perdido', () => {
  beforeEach(() => vi.mocked(pedirTrocaDoAutenticador).mockClear())
  afterEach(cleanup)

  it('a etapa do código oferece "Perdi o autenticador"; o pedido é registrado uma vez e a tela confirma', async () => {
    montar(acesso('confirmar_fator'), '/entrar')
    fireEvent.click(screen.getByRole('link', { name: 'Perdi o autenticador' }))
    expect(pedirTrocaDoAutenticador).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Registrar o pedido de troca' }))
    expect(await screen.findByText(/Pedido registrado. Procure o dono ou o desenvolvedor/)).toBeTruthy()
    expect(pedirTrocaDoAutenticador).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: /Registrar o pedido/ })).toBeNull()
  })

  it('falha ao registrar mostra o erro e deixa tentar de novo', async () => {
    vi.mocked(pedirTrocaDoAutenticador).mockRejectedValueOnce(new Error('sem rede'))
    montar(acesso('confirmar_fator'), '/entrar/perdi-o-autenticador')
    fireEvent.click(screen.getByRole('button', { name: 'Registrar o pedido de troca' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByText(/Pedido registrado/)).toBeTruthy()
    expect(pedirTrocaDoAutenticador).toHaveBeenCalledTimes(2)
  })

  it('sem ter entrado com a senha, a tela não registra pedido', () => {
    montar(acesso('sem_sessao'), '/entrar/perdi-o-autenticador')
    expect(screen.getByText(/entre primeiro com o seu e-mail e a sua senha/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Registrar o pedido/ })).toBeNull()
  })
})

describe('sessão terminada e acesso encerrado', () => {
  afterEach(() => {
    cleanup()
    definirAoPerderSessao(null)
  })

  it('resposta 401 da API de dados avisa quem cuida da sessão; outras respostas não', async () => {
    const aviso = vi.fn()
    definirAoPerderSessao(aviso)
    const responder = (status: number) => comAvisoDeSessaoPerdida(async () => new Response(null, { status }))
    await responder(200)('https://exemplo.invalid/rest/v1/rpc/minhas_permissoes')
    await responder(403)('https://exemplo.invalid/rest/v1/rpc/minhas_permissoes')
    await responder(401)('https://exemplo.invalid/auth/v1/token')
    expect(aviso).not.toHaveBeenCalled()
    await responder(401)('https://exemplo.invalid/rest/v1/rpc/minhas_permissoes')
    expect(aviso).toHaveBeenCalledTimes(1)
  })

  it('sessão terminada leva a /entrar com a mensagem e guarda de onde a pessoa veio', () => {
    montar(acesso('sem_sessao', { sessaoExpirada: true }), '/painel/financeiro')
    expect(screen.getByText('Sua sessão terminou. Entre de novo.')).toBeTruthy()
    expect(screen.getByText('de=/painel/financeiro')).toBeTruthy()
    expect(screen.queryByText('painel aberto')).toBeNull()
  })

  it('conta desativada mostra a mensagem de acesso encerrado', () => {
    montar(acesso('sem_sessao', { acessoEncerrado: true }), '/entrar')
    expect(screen.getByText('Seu acesso foi encerrado. Procure o Departamento Pessoal.')).toBeTruthy()
    expect(screen.queryByText(/Sua sessão terminou/)).toBeNull()
  })
})

describe('inatividade', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('passado o tempo sem uso, a saída é chamada uma vez', () => {
    const sair = vi.fn()
    const desligar = vigiarInatividade(30, sair)
    vi.advanceTimersByTime(29 * 60_000)
    expect(sair).not.toHaveBeenCalled()
    vi.advanceTimersByTime(60_000)
    expect(sair).toHaveBeenCalledTimes(1)
    window.dispatchEvent(new Event('keydown'))
    vi.advanceTimersByTime(60 * 60_000)
    expect(sair).toHaveBeenCalledTimes(1)
    desligar()
  })

  it('qualquer uso recomeça a contagem; desligar cancela', () => {
    const sair = vi.fn()
    const desligar = vigiarInatividade(30, sair)
    vi.advanceTimersByTime(20 * 60_000)
    window.dispatchEvent(new Event('pointerdown'))
    vi.advanceTimersByTime(20 * 60_000)
    expect(sair).not.toHaveBeenCalled()
    desligar()
    vi.advanceTimersByTime(60 * 60_000)
    expect(sair).not.toHaveBeenCalled()
  })
})

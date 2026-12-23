import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { useAcesso } from './contexto'
import { podeVerPainel } from './permissoes'
import { ProvedorDeAcesso } from './ProvedorDeAcesso'

type Ouvinte = (evento: string, sessao: unknown) => void

// Cliente de mentira: só o que o ProvedorDeAcesso usa. Nenhuma rede.
const falso = vi.hoisted(() => {
  const ouvintes: Ouvinte[] = []
  const estado = { linha: null as Record<string, unknown> | null, falhaNaLeitura: false }
  const avisar = (evento: string, sessao: unknown) => ouvintes.forEach((ouvinte) => ouvinte(evento, sessao))
  const cliente = {
    auth: {
      onAuthStateChange: (ouvinte: Ouvinte) => {
        ouvintes.push(ouvinte)
        return { data: { subscription: { unsubscribe: () => ouvintes.splice(ouvintes.indexOf(ouvinte), 1) } } }
      },
      mfa: {
        getAuthenticatorAssuranceLevel: async () => ({ data: { currentLevel: 'aal2', nextLevel: 'aal2' }, error: null }),
      },
      signOut: vi.fn(async () => {
        avisar('SIGNED_OUT', null)
        return { error: null }
      }),
      getSession: async () => ({ data: { session: null } }),
      refreshSession: async () => ({ error: null }),
    },
    rpc: vi.fn(async (nome: string) => {
      if (nome !== 'minhas_permissoes') return { data: null, error: null }
      if (estado.falhaNaLeitura) return { data: null, error: { code: 'PGRST301' } }
      return { data: estado.linha ? [estado.linha] : [], error: null }
    }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { valor: 30 }, error: null }) }) }) }),
  }
  return { cliente, estado, avisar }
})

vi.mock('../dados/cliente', () => ({ supabase: falso.cliente, definirAoPerderSessao: () => {} }))

function Leitor() {
  const { etapa, usuario, permissoes, acessoEncerrado, sessaoExpirada } = useAcesso()
  return (
    <p>
      {[
        etapa,
        permissoes?.situacao,
        `gravacao=${podeVerPainel(usuario, 7)}`,
        `encerrado=${acessoEncerrado}`,
        `expirada=${sessaoExpirada}`,
      ].join(' ')}
    </p>
  )
}

async function entrar() {
  render(
    <ProvedorDeAcesso>
      <Leitor />
    </ProvedorDeAcesso>,
  )
  await act(async () => {
    falso.avisar('SIGNED_IN', { user: { id: 'u1', email: 'pessoa@exemplo.com' } })
    await new Promise((feito) => setTimeout(feito, 0))
  })
}

describe('ProvedorDeAcesso com as permissões do banco', () => {
  beforeEach(() => {
    falso.estado.linha = null
    falso.estado.falhaNaLeitura = false
    falso.cliente.rpc.mockClear()
    falso.cliente.auth.signOut.mockClear()
  })
  afterEach(cleanup)

  it('conta ativa: carrega o que o dono liberou e registra a entrada uma vez', async () => {
    falso.estado.linha = { perfil: 'leitor', paineis: [7], dados_sensiveis: [], pode_administrar: false, ativo: true }
    await entrar()
    await waitFor(() => expect(screen.getByText(/autenticado pronto gravacao=true encerrado=false/)).toBeTruthy())
    const entradas = falso.cliente.rpc.mock.calls.filter(([nome]) => nome === 'registrar_acesso')
    expect(entradas).toEqual([['registrar_acesso', { p_tipo: 'entrada', p_painel: undefined, p_alvo: undefined }]])
    expect(falso.cliente.auth.signOut).not.toHaveBeenCalled()
  })

  it('conta desativada (ativo = false): a tela sai sozinha e marca o acesso encerrado', async () => {
    falso.estado.linha = { perfil: 'leitor', paineis: [7], dados_sensiveis: [], pode_administrar: false, ativo: false }
    await entrar()
    await waitFor(() => expect(screen.getByText(/sem_sessao .* gravacao=false encerrado=true expirada=false/)).toBeTruthy())
    expect(falso.cliente.auth.signOut).toHaveBeenCalledTimes(1)
    expect(falso.cliente.rpc.mock.calls.some(([nome]) => nome === 'registrar_acesso')).toBe(false)
  })

  it('falha na leitura das permissões: entra, mas nada fica liberado', async () => {
    falso.estado.falhaNaLeitura = true
    await entrar()
    await waitFor(() => expect(screen.getByText(/autenticado erro gravacao=false/)).toBeTruthy())
  })

  it('conta sem cadastro no painel: nada liberado e nenhuma entrada registrada', async () => {
    await entrar()
    await waitFor(() => expect(screen.getByText(/autenticado pronto gravacao=false/)).toBeTruthy())
    expect(falso.cliente.rpc.mock.calls.some(([nome]) => nome === 'registrar_acesso')).toBe(false)
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { useAcesso } from './contexto'
import { vigiarInatividade } from './inatividade'
import { ProvedorDeAcesso } from './ProvedorDeAcesso'

type Ouvinte = (evento: string, sessao: unknown) => void

const falso = vi.hoisted(() => {
  const ouvintes: Ouvinte[] = []
  const chamadas: string[] = []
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
        chamadas.push('signOut')
        avisar('SIGNED_OUT', null)
        return { error: null }
      }),
      getSession: async () => ({ data: { session: null } }),
      refreshSession: async () => ({ error: null }),
    },
    rpc: vi.fn(async (nome: string, args?: { p_tipo?: string }) => {
      if (nome === 'registrar_acesso') chamadas.push(String(args?.p_tipo))
      if (nome !== 'minhas_permissoes') return { data: null, error: null }
      return { data: [{ perfil: 'leitor', paineis: [7], dados_sensiveis: [], pode_administrar: false, ativo: true }], error: null }
    }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { valor: 30 }, error: null }) }) }) }),
  }
  return { cliente, chamadas, avisar }
})

vi.mock('../dados/cliente', () => ({ supabase: falso.cliente, definirAoPerderSessao: () => {} }))

const MINUTO = 60_000
const sessao = (id: string) => ({
  access_token: `x.${btoa(JSON.stringify({ session_id: id }))}.x`,
  user: { id: 'u1', email: 'pessoa@exemplo.com' },
})

function Leitor() {
  const { etapa, sessaoExpirada, sair } = useAcesso()
  return (
    <>
      <p>{`${etapa} expirada=${sessaoExpirada}`}</p>
      <button type="button" onClick={() => void sair()}>
        Sair
      </button>
    </>
  )
}

const passar = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

/** Abre uma aba: monta a tela e entrega a sessão que o cliente recuperou (ou a que acabou de entrar). */
async function abrir(evento: string, id: string) {
  const aba = render(
    <ProvedorDeAcesso>
      <Leitor />
    </ProvedorDeAcesso>,
  )
  await act(async () => falso.avisar(evento, sessao(id)))
  await passar(1)
  return aba
}

const registros = (tipo: string) => falso.chamadas.filter((c) => c === tipo).length

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  falso.chamadas.length = 0
  falso.cliente.auth.signOut.mockClear()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('saída por inatividade ao fechar e reabrir a aba', () => {
  it('reaberta depois do prazo: não entra, encerra a sessão e registra a saída', async () => {
    const aba = await abrir('SIGNED_IN', 's1')
    expect(screen.getByText('autenticado expirada=false')).toBeTruthy()
    aba.unmount()
    vi.setSystemTime(Date.now() + 31 * MINUTO)

    await abrir('INITIAL_SESSION', 's1')
    expect(screen.getByText('sem_sessao expirada=true')).toBeTruthy()
    expect(falso.cliente.auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
    expect(registros('saida')).toBe(1)
    expect(registros('entrada')).toBe(1)
  })

  it('reaberta dentro do prazo: continua e vence no tempo que faltava', async () => {
    const aba = await abrir('SIGNED_IN', 's1')
    aba.unmount()
    vi.setSystemTime(Date.now() + 10 * MINUTO)

    await abrir('INITIAL_SESSION', 's1')
    expect(screen.getByText('autenticado expirada=false')).toBeTruthy()
    await passar(19 * MINUTO)
    expect(falso.cliente.auth.signOut).not.toHaveBeenCalled()
    await passar(2 * MINUTO)
    expect(falso.cliente.auth.signOut).toHaveBeenCalledTimes(1)
  })

  it('entrada nova (outra sessão) não herda a parada da anterior', async () => {
    const aba = await abrir('SIGNED_IN', 's1')
    aba.unmount()
    vi.setSystemTime(Date.now() + 24 * 60 * MINUTO)

    await abrir('SIGNED_IN', 's2')
    expect(screen.getByText('autenticado expirada=false')).toBeTruthy()
    expect(falso.cliente.auth.signOut).not.toHaveBeenCalled()
  })
})

describe('várias abas', () => {
  it('a aba esquecida não derruba a que está em uso', async () => {
    const [esquecida, emUso] = [new EventTarget() as Window, new EventTarget() as Window]
    const sair = vi.fn()
    const a = vigiarInatividade(30, sair, esquecida, 's1')
    const b = vigiarInatividade(30, sair, emUso, 's1')
    for (let i = 0; i < 6; i++) {
      await passar(10 * MINUTO)
      emUso.dispatchEvent(new Event('keydown'))
    }
    expect(sair).not.toHaveBeenCalled()
    await passar(30 * MINUTO)
    expect(sair).toHaveBeenCalledTimes(2)
    a()
    b()
  })

  it('computador que dormiu: o primeiro toque depois do prazo encerra, não renova', () => {
    const sair = vi.fn()
    const desligar = vigiarInatividade(30, sair, window, 's1')
    vi.setSystemTime(Date.now() + 3 * 60 * MINUTO)
    window.dispatchEvent(new Event('pointerdown'))
    expect(sair).toHaveBeenCalledTimes(1)
    desligar()
  })
})

describe('registro da saída', () => {
  it('ao sair, registra antes de encerrar a sessão', async () => {
    await abrir('SIGNED_IN', 's1')
    falso.chamadas.length = 0
    await act(async () => screen.getByText('Sair').click())
    await passar(1)
    expect(falso.chamadas).toEqual(['saida', 'signOut'])
  })

  it('na inatividade, registra antes de encerrar', async () => {
    await abrir('SIGNED_IN', 's1')
    falso.chamadas.length = 0
    await passar(31 * MINUTO)
    expect(falso.chamadas).toEqual(['saida', 'signOut'])
  })

  it('registro pendurado não segura a saída', async () => {
    await abrir('SIGNED_IN', 's1')
    falso.cliente.rpc.mockImplementationOnce(() => new Promise(() => {}))
    await act(async () => screen.getByText('Sair').click())
    await passar(5_000)
    expect(falso.cliente.auth.signOut).toHaveBeenCalledTimes(1)
  })
})

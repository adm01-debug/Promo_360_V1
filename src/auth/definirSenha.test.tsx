import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { lerChegada } from './chegadaPorLink'
import { ContextoDeAcesso, type Acesso } from './contexto'
import { DefinirSenha } from './DefinirSenha'
import { Entrar } from './Entrar'

const TOKEN = 'token-secreto-do-link'
const SENHA = 'uma frase bem longa 42'
const EMAIL = 'alguem@exemplo.invalid'
const SESSAO_NO_LINK = `access_token=${TOKEN}&refresh_token=${TOKEN}-r&expires_in=3600&token_type=bearer`

// Cliente de mentira: só o que as telas usam. Nenhuma rede.
const falso = vi.hoisted(() => {
  const estado = {
    temSessao: true,
    /** O cliente de verdade abre a sessão com o trecho `#access_token` e o apaga do endereço. */
    consomeOTrecho: true,
    atual: 'aal1',
    proximo: 'aal1',
    erroDoToken: null as { code: string } | null,
    erroDaSenha: null as { code: string; status?: number } | null,
    erroDoEnvio: null as { code?: string; status?: number; name?: string } | null,
    envioEstoura: false,
  }
  const cliente = {
    auth: {
      getSession: vi.fn(async () => {
        if (estado.consomeOTrecho) window.location.hash = ''
        return { data: { session: estado.temSessao ? { user: { id: 'u1' } } : null }, error: null }
      }),
      verifyOtp: vi.fn(async () => ({ data: {}, error: estado.erroDoToken })),
      exchangeCodeForSession: vi.fn(async () => ({ data: {}, error: estado.erroDoToken })),
      updateUser: vi.fn(async () => ({ data: {}, error: estado.erroDaSenha })),
      resetPasswordForEmail: vi.fn(async () => {
        if (estado.envioEstoura) throw new TypeError('Failed to fetch')
        return { data: estado.erroDoEnvio ? null : {}, error: estado.erroDoEnvio }
      }),
      mfa: {
        getAuthenticatorAssuranceLevel: vi.fn(async () => ({
          data: { currentLevel: estado.atual, nextLevel: estado.proximo, currentAuthenticationMethods: [] },
          error: null,
        })),
        listFactors: vi.fn(async () => ({ data: { totp: [{ id: 'f1' }], all: [] }, error: null })),
        challengeAndVerify: vi.fn(async () => {
          estado.atual = 'aal2'
          return { data: {}, error: null }
        }),
      },
    },
  }
  return { cliente, estado }
})

vi.mock('../dados/cliente', () => ({ supabase: falso.cliente }))

const auth = falso.cliente.auth
const SAIDAS = ['log', 'info', 'warn', 'error', 'debug'] as const
let saidas: MockInstance[] = []

function abrir(endereco: string) {
  window.history.replaceState(null, '', endereco)
  render(
    <MemoryRouter initialEntries={['/entrar/definir-senha']}>
      <Routes>
        <Route path="/entrar/definir-senha" element={<DefinirSenha />} />
        <Route path="/entrar" element={<p>etapa do autenticador</p>} />
        <Route path="/entrar/perdi-o-autenticador" element={<p>pedido de troca</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

function abrirEntrada() {
  const acesso: Acesso = {
    etapa: 'sem_sessao',
    usuario: null,
    sessaoExpirada: false,
    erro: null,
    sair: async () => {},
    conferirDeNovo: async () => {},
  }
  window.history.replaceState(null, '', '/entrar')
  render(
    <ContextoDeAcesso.Provider value={acesso}>
      <MemoryRouter initialEntries={['/entrar']}>
        <Entrar />
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

function digitarSenhas(senha: string, repeticao: string = senha) {
  fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: senha } })
  fireEvent.change(screen.getByLabelText('Repita a nova senha'), { target: { value: repeticao } })
  fireEvent.click(screen.getByRole('button', { name: 'Salvar a senha' }))
}

function digitarCodigo(codigo: string) {
  fireEvent.change(screen.getByLabelText(/Código de 6 dígitos/), { target: { value: codigo } })
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
}

async function pedirLink(email: string) {
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: email } })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar o link' }))
  return (await screen.findByRole('status')).textContent
}

/** O que foi escrito no console, em texto, para procurar segredo. */
const escritoNoConsole = () => JSON.stringify(saidas.flatMap((saida) => saida.mock.calls))

beforeEach(() => {
  Object.assign(falso.estado, {
    temSessao: true,
    consomeOTrecho: true,
    atual: 'aal1',
    proximo: 'aal1',
    erroDoToken: null,
    erroDaSenha: null,
    erroDoEnvio: null,
    envioEstoura: false,
  })
  vi.clearAllMocks()
  window.localStorage.clear()
  window.sessionStorage.clear()
  saidas = SAIDAS.map((nome) => vi.spyOn(console, nome).mockImplementation(() => {}))
})

afterEach(() => {
  cleanup()
  // Vale para todos os testes: nada de senha, token ou e-mail no console nem no armazenamento da aba.
  const rastros = escritoNoConsole() + JSON.stringify({ ...window.localStorage }) + JSON.stringify({ ...window.sessionStorage })
  for (const segredo of [SENHA, TOKEN, EMAIL]) expect(rastros).not.toContain(segredo)
  saidas.forEach((saida) => saida.mockRestore())
})

describe('leitura do link', () => {
  it('reconhece cada forma de chegada sem guardar o token', () => {
    const base = 'https://promo360.exemplo.invalid/entrar/definir-senha'
    expect(lerChegada(base)).toEqual({ forma: 'sem_link' })
    expect(lerChegada(`${base}#${SESSAO_NO_LINK}&type=invite`)).toEqual({ forma: 'sessao', tipo: 'invite' })
    expect(lerChegada(`${base}#${SESSAO_NO_LINK}&type=recovery`)).toEqual({ forma: 'sessao', tipo: 'recovery' })
    // Link de outro tipo (entrada por link, confirmação de cadastro) não abre a troca de senha.
    expect(lerChegada(`${base}#${SESSAO_NO_LINK}&type=magiclink`)).toEqual({ forma: 'sessao', tipo: null })
    expect(lerChegada(`${base}?token_hash=${TOKEN}&type=invite`)).toEqual({ forma: 'token', tipo: 'invite' })
    expect(lerChegada(`${base}?code=${TOKEN}`)).toEqual({ forma: 'codigo' })
    expect(lerChegada(`${base}#error=access_denied&error_code=otp_expired`)).toEqual({ forma: 'erro' })
    expect(lerChegada(`${base}?error_description=Link+vencido`)).toEqual({ forma: 'erro' })
    expect(JSON.stringify(lerChegada(`${base}?token_hash=${TOKEN}&type=invite`))).not.toContain(TOKEN)
  })
})

describe('definir a senha pelo link', () => {
  it('convite sem autenticador: define a senha sem pedir código e segue para o cadastro do autenticador', async () => {
    abrir(`/entrar/definir-senha#${SESSAO_NO_LINK}&type=invite`)
    expect(screen.getByRole('status').textContent).toBe('Conferindo o link…')
    expect(await screen.findByText(/Regra: pelo menos 12 caracteres/)).toBeTruthy()
    expect(screen.queryByLabelText(/Código de 6 dígitos/)).toBeNull()
    expect(window.location.hash).toBe('')
    expect(window.location.search).toBe('')

    digitarSenhas(SENHA)
    expect(await screen.findByText('etapa do autenticador')).toBeTruthy()
    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith({ password: SENHA })
    expect(auth.mfa.challengeAndVerify).not.toHaveBeenCalled()
  })

  it('recuperação com autenticador: exige o código antes de mostrar ou trocar a senha', async () => {
    falso.estado.proximo = 'aal2'
    abrir(`/entrar/definir-senha#${SESSAO_NO_LINK}&type=recovery`)
    expect(await screen.findByLabelText(/Código de 6 dígitos/)).toBeTruthy()
    expect(screen.queryByLabelText('Nova senha')).toBeNull()
    expect(auth.updateUser).not.toHaveBeenCalled()

    digitarCodigo('123456')
    expect(await screen.findByLabelText('Nova senha')).toBeTruthy()
    expect(auth.mfa.challengeAndVerify).toHaveBeenCalledExactlyOnceWith({ factorId: 'f1', code: '123456' })
    expect(auth.updateUser).not.toHaveBeenCalled()

    digitarSenhas(SENHA)
    expect(await screen.findByText('etapa do autenticador')).toBeTruthy()
    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith({ password: SENHA })
    expect(auth.mfa.challengeAndVerify.mock.invocationCallOrder[0]!).toBeLessThan(
      auth.updateUser.mock.invocationCallOrder[0]!,
    )
  })

  it('código errado não libera a troca da senha', async () => {
    falso.estado.proximo = 'aal2'
    auth.mfa.challengeAndVerify.mockResolvedValueOnce({ data: {}, error: { code: 'mfa_verification_failed' } } as never)
    abrir(`/entrar/definir-senha#${SESSAO_NO_LINK}&type=recovery`)
    await screen.findByLabelText(/Código de 6 dígitos/)
    digitarCodigo('000000')
    expect((await screen.findByRole('alert')).textContent).toBe('Código incorreto ou vencido. Tente o código atual.')
    expect(screen.queryByLabelText('Nova senha')).toBeNull()
    expect(auth.updateUser).not.toHaveBeenCalled()
  })

  it('se o servidor recusar a troca por faltar a segunda etapa, a tela volta para o código', async () => {
    falso.estado.erroDaSenha = { code: 'insufficient_aal', status: 403 }
    abrir(`/entrar/definir-senha#${SESSAO_NO_LINK}&type=recovery`)
    await screen.findByLabelText('Nova senha')
    digitarSenhas(SENHA)
    expect(await screen.findByLabelText(/Código de 6 dígitos/)).toBeTruthy()
    expect(screen.queryByText('etapa do autenticador')).toBeNull()
  })

  it('senha curta ou senhas diferentes: mostra o motivo e não envia nada', async () => {
    abrir(`/entrar/definir-senha#${SESSAO_NO_LINK}&type=invite`)
    await screen.findByLabelText('Nova senha')

    digitarSenhas('curta123')
    expect(screen.getByRole('alert').textContent).toBe('A senha precisa ter pelo menos 12 caracteres.')

    digitarSenhas(SENHA, `${SENHA}!`)
    expect(screen.getByRole('alert').textContent).toMatch(/As duas senhas não são iguais/)

    expect(auth.updateUser).not.toHaveBeenCalled()
    expect(screen.queryByText('etapa do autenticador')).toBeNull()
  })

  it('senha recusada pelo servidor: mostra o motivo e continua na tela', async () => {
    falso.estado.erroDaSenha = { code: 'weak_password', status: 422 }
    abrir(`/entrar/definir-senha#${SESSAO_NO_LINK}&type=invite`)
    await screen.findByLabelText('Nova senha')
    digitarSenhas(SENHA)
    expect((await screen.findByRole('alert')).textContent).toMatch(/recusou esta senha por ser fraca/)
    expect(screen.queryByText('etapa do autenticador')).toBeNull()
  })

  it('link vencido: avisa, limpa o endereço e oferece pedir novo link, sem campo de senha', async () => {
    falso.estado.consomeOTrecho = false
    abrir('/entrar/definir-senha#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid')
    expect((await screen.findByRole('alert')).textContent).toMatch(/Este link não vale mais/)
    expect(window.location.hash).toBe('')
    expect(screen.queryByLabelText('Nova senha')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Pedir novo link' }))
    expect(await pedirLink(EMAIL)).toMatch(/Se houver conta com este e-mail/)
    expect(auth.updateUser).not.toHaveBeenCalled()
  })

  it('sem link, mesmo com sessão aberta, a tela não troca senha', async () => {
    abrir('/entrar/definir-senha')
    expect((await screen.findByRole('alert')).textContent).toMatch(/Este link não vale mais/)
    expect(screen.queryByLabelText('Nova senha')).toBeNull()
    expect(auth.mfa.getAuthenticatorAssuranceLevel).not.toHaveBeenCalled()
  })

  it('link de outro tipo, ou trecho que o cliente não conseguiu usar, é link inválido', async () => {
    abrir(`/entrar/definir-senha#${SESSAO_NO_LINK}&type=magiclink`)
    expect((await screen.findByRole('alert')).textContent).toMatch(/Este link não vale mais/)
    cleanup()

    falso.estado.consomeOTrecho = false
    abrir(`/entrar/definir-senha#${SESSAO_NO_LINK}&type=recovery`)
    expect((await screen.findByRole('alert')).textContent).toMatch(/Este link não vale mais/)
    expect(window.location.href).not.toContain(TOKEN)
    expect(screen.queryByLabelText('Nova senha')).toBeNull()
  })

  it('link com token_hash: confere com o servidor, limpa o endereço e segue; token recusado é link inválido', async () => {
    falso.estado.temSessao = false
    abrir(`/entrar/definir-senha?token_hash=${TOKEN}&type=recovery`)
    expect(await screen.findByLabelText('Nova senha')).toBeTruthy()
    expect(auth.verifyOtp).toHaveBeenCalledExactlyOnceWith({ token_hash: TOKEN, type: 'recovery' })
    expect(window.location.search).toBe('')
    cleanup()

    falso.estado.erroDoToken = { code: 'otp_expired' }
    abrir(`/entrar/definir-senha?token_hash=${TOKEN}&type=invite`)
    expect((await screen.findByRole('alert')).textContent).toMatch(/Este link não vale mais/)
    expect(window.location.search).toBe('')
  })

  it('link com code (PKCE): troca o código pela sessão; código recusado é link inválido', async () => {
    falso.estado.temSessao = false
    abrir(`/entrar/definir-senha?code=${TOKEN}`)
    expect(await screen.findByLabelText('Nova senha')).toBeTruthy()
    expect(auth.exchangeCodeForSession).toHaveBeenCalledExactlyOnceWith(TOKEN)
    expect(window.location.search).toBe('')
    cleanup()

    falso.estado.erroDoToken = { code: 'bad_code_verifier' }
    abrir(`/entrar/definir-senha?code=${TOKEN}`)
    expect((await screen.findByRole('alert')).textContent).toMatch(/Este link não vale mais/)
  })
})

describe('esqueci a senha / primeiro acesso', () => {
  it('pede o link com o endereço de volta certo', async () => {
    abrirEntrada()
    fireEvent.click(screen.getByRole('button', { name: 'Esqueci a senha / primeiro acesso' }))
    await pedirLink(`  ${EMAIL} `)
    expect(auth.resetPasswordForEmail).toHaveBeenCalledExactlyOnceWith(EMAIL, {
      redirectTo: `${window.location.origin}/entrar/definir-senha`,
    })
    fireEvent.click(screen.getByRole('button', { name: 'Voltar para a entrada' }))
    expect(screen.getByLabelText('Senha')).toBeTruthy()
  })

  it('a resposta é a mesma quando o envio dá certo e quando o servidor recusa (conta existe ou não)', async () => {
    abrirEntrada()
    fireEvent.click(screen.getByRole('button', { name: 'Esqueci a senha / primeiro acesso' }))
    const comSucesso = await pedirLink(EMAIL)
    expect(comSucesso).toMatch(/^Se houver conta com este e-mail, enviamos um link/)

    for (const recusa of [
      { code: 'over_email_send_rate_limit', status: 429 },
      { code: 'user_not_found', status: 404 },
      { code: 'unexpected_failure', status: 500 },
    ]) {
      cleanup()
      falso.estado.erroDoEnvio = recusa
      abrirEntrada()
      fireEvent.click(screen.getByRole('button', { name: 'Esqueci a senha / primeiro acesso' }))
      expect(await pedirLink(EMAIL)).toBe(comSucesso)
      expect(screen.queryByRole('alert')).toBeNull()
    }
  })

  it('sem conexão (o pedido nem chegou ao servidor) avisa e deixa tentar de novo', async () => {
    falso.estado.envioEstoura = true
    abrirEntrada()
    fireEvent.click(screen.getByRole('button', { name: 'Esqueci a senha / primeiro acesso' }))
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: EMAIL } })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar o link' }))
    expect((await screen.findByRole('alert')).textContent).toMatch(/Sem conexão com o servidor de acesso/)
    expect(screen.queryByRole('status')).toBeNull()

    falso.estado.envioEstoura = false
    falso.estado.erroDoEnvio = { name: 'AuthRetryableFetchError', status: 0 }
    fireEvent.click(screen.getByRole('button', { name: 'Enviar o link' }))
    await waitFor(() => expect(auth.resetPasswordForEmail).toHaveBeenCalledTimes(2))
    expect(screen.queryByRole('status')).toBeNull()
  })
})

describe('nada sensível sai da tela', () => {
  it('o caminho inteiro (link, código, senha, pedido de link) não escreve nada no console nem no armazenamento', async () => {
    falso.estado.proximo = 'aal2'
    abrir(`/entrar/definir-senha#${SESSAO_NO_LINK}&type=recovery`)
    await screen.findByLabelText(/Código de 6 dígitos/)
    digitarCodigo('123456')
    await screen.findByLabelText('Nova senha')
    digitarSenhas('curta')
    digitarSenhas(SENHA)
    await screen.findByText('etapa do autenticador')
    cleanup()

    falso.estado.erroDoEnvio = { code: 'over_email_send_rate_limit', status: 429 }
    abrirEntrada()
    fireEvent.click(screen.getByRole('button', { name: 'Esqueci a senha / primeiro acesso' }))
    await pedirLink(EMAIL)

    for (const saida of saidas) expect(saida).not.toHaveBeenCalled()
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
    expect(window.location.href).not.toContain(TOKEN)
  })
})

describe('entrada: avisos e campos', () => {
  const etapa = (qual: Acesso['etapa'], aviso?: string) => {
    render(
      <ContextoDeAcesso.Provider
        value={{ etapa: qual, usuario: qual === 'sem_sessao' ? null : { id: 'u1', email: EMAIL }, sessaoExpirada: false, erro: null, sair: async () => {}, conferirDeNovo: async () => {} }}
      >
        <MemoryRouter initialEntries={[{ pathname: '/entrar', state: { aviso } }]}>
          <Entrar />
        </MemoryRouter>
      </ContextoDeAcesso.Provider>,
    )
  }
  afterEach(cleanup)

  it('depois de salvar a senha, a entrada confirma', () => {
    etapa('sem_sessao', 'senha-salva')
    expect(screen.getByText('Senha salva. Entre com a nova senha.').getAttribute('role')).toBe('status')
    cleanup()
    etapa('confirmar_fator', 'senha-salva')
    expect(screen.getByText('Senha salva. Falta só a segunda etapa.')).toBeTruthy()
    cleanup()
    etapa('sem_sessao')
    expect(screen.queryByText(/Senha salva/)).toBeNull()
  })

  it('enviar vazio diz o que falta em cada campo, sem balão do navegador, e leva o foco ao primeiro', () => {
    etapa('sem_sessao')
    const email = screen.getByLabelText<HTMLInputElement>('E-mail')
    const formulario = email.closest('form')!
    expect(formulario.noValidate).toBe(true)
    fireEvent.submit(formulario)
    const aviso = screen.getByText('Informe o e-mail.')
    expect(email.getAttribute('aria-invalid')).toBe('true')
    expect(email.getAttribute('aria-describedby')).toBe(aviso.id)
    expect(document.activeElement).toBe(email)
    expect(screen.getByText('Informe a senha.')).toBeTruthy()
    fireEvent.change(email, { target: { value: EMAIL } })
    expect(screen.queryByText('Informe o e-mail.')).toBeNull()
  })
})

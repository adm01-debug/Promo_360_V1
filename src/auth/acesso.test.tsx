import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { etapaDeAcesso, mensagemDeErroDeAcesso, type Etapa } from './acesso'
import { ContextoDeAcesso, type Acesso } from './contexto'
import { RotaProtegida } from './RotaProtegida'

describe('etapaDeAcesso', () => {
  it('sem sessão não entra, mesmo com nível informado', () => {
    expect(etapaDeAcesso(false, null)).toBe('sem_sessao')
    expect(etapaDeAcesso(false, { atual: 'aal2', proximo: 'aal2' })).toBe('sem_sessao')
  })

  it('com sessão e nível ainda não conferido, espera', () => {
    expect(etapaDeAcesso(true, null)).toBe('carregando')
  })

  it('só a sessão com a segunda etapa feita abre o painel', () => {
    expect(etapaDeAcesso(true, { atual: 'aal2', proximo: 'aal2' })).toBe('autenticado')
    expect(etapaDeAcesso(true, { atual: 'aal1', proximo: 'aal2' })).toBe('confirmar_fator')
    expect(etapaDeAcesso(true, { atual: 'aal1', proximo: 'aal1' })).toBe('cadastrar_fator')
    expect(etapaDeAcesso(true, { atual: null, proximo: null })).toBe('cadastrar_fator')
  })
})

describe('mensagemDeErroDeAcesso', () => {
  it('traduz os erros conhecidos e não repassa texto técnico', () => {
    expect(mensagemDeErroDeAcesso({ code: 'invalid_credentials', status: 400 })).toBe('E-mail ou senha incorretos.')
    expect(mensagemDeErroDeAcesso({ status: 429 })).toMatch(/Muitas tentativas/)
    expect(mensagemDeErroDeAcesso({ code: 'over_request_rate_limit' })).toMatch(/Muitas tentativas/)
    expect(mensagemDeErroDeAcesso({ name: 'AuthRetryableFetchError', status: 0 })).toMatch(/Sem conexão/)
    expect(mensagemDeErroDeAcesso({ code: 'mfa_verification_failed' })).toMatch(/Código incorreto/)
    expect(mensagemDeErroDeAcesso({ code: 'erro_novo', status: 500 })).toMatch(/Não foi possível/)
  })
})

function Destino() {
  const local = useLocation()
  const de = (local.state as { de?: string } | null)?.de ?? ''
  return <p>{`entrar de=${de}`}</p>
}

function abrir(etapa: Etapa, rota: string) {
  const acesso: Acesso = {
    etapa,
    usuario: etapa === 'sem_sessao' || etapa === 'carregando' ? null : { id: 'u1', email: 'pessoa@exemplo.com' },
    sessaoExpirada: false,
    erro: null,
    sair: async () => {},
    conferirDeNovo: async () => {},
    permissoes: {
      situacao: 'pronto',
      permissoes: { perfil: 'master', paineis: [1, 4], dadosSensiveis: [], podeAdministrar: true, ativo: true },
    },
  }
  render(
    <ContextoDeAcesso.Provider value={acesso}>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route path="/entrar" element={<Destino />} />
          <Route element={<RotaProtegida />}>
            <Route path="/painel/:slug" element={<p>painel aberto</p>} />
            <Route element={<RotaProtegida exigeAdministracao />}>
              <Route path="/administracao" element={<p>administração aberta</p>} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

describe('RotaProtegida', () => {
  afterEach(cleanup)

  it.each<Etapa>(['sem_sessao', 'carregando', 'confirmar_fator', 'cadastrar_fator', 'falha'])(
    'na etapa %s manda para /entrar guardando de onde veio',
    (etapa) => {
      abrir(etapa, '/painel/financeiro')
      expect(screen.getByText('entrar de=/painel/financeiro')).toBeTruthy()
      expect(screen.queryByText('painel aberto')).toBeNull()
    },
  )

  it('com as duas etapas feitas abre o painel e a administração', () => {
    abrir('autenticado', '/painel/financeiro')
    expect(screen.getByText('painel aberto')).toBeTruthy()
    cleanup()
    abrir('autenticado', '/administracao')
    expect(screen.getByText('administração aberta')).toBeTruthy()
  })

  it('sem as duas etapas a administração também fica fechada', () => {
    abrir('confirmar_fator', '/administracao')
    expect(screen.getByText('entrar de=/administracao')).toBeTruthy()
  })
})

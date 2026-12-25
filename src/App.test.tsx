import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { App } from './App'
import { ContextoDeAcesso, type Acesso } from './auth/contexto'
import { DONO_DE_TESTE, leitorCom, TUDO_LIBERADO } from './auth/teste/permissoes'
import { FalhaAoLerFicha, obterFicha } from './dados/fonteDasFichas'

const ENTROU: Acesso = {
  etapa: 'autenticado',
  usuario: { id: 'u1', email: 'pessoa@exemplo.com' },
  sessaoExpirada: false,
  erro: null,
  sair: async () => {},
  conferirDeNovo: async () => {},
  permissoes: TUDO_LIBERADO,
}
let acesso: Acesso = ENTROU

vi.mock('./auth/ProvedorDeAcesso', () => ({
  ProvedorDeAcesso: ({ children }: { children: ReactNode }) => <ContextoDeAcesso.Provider value={acesso}>{children}</ContextoDeAcesso.Provider>,
}))
vi.mock('./dados/fonteDasFichas', async (original) => {
  const verdadeiro = await original<typeof import('./dados/fonteDasFichas')>()
  return { ...verdadeiro, obterFicha: vi.fn(verdadeiro.obterFicha) }
})

function abrir(rota: string, valor: Acesso = ENTROU) {
  acesso = valor
  window.history.pushState({}, '', rota)
  return render(<App />)
}

/** Exatamente um título de nível 1, com o texto esperado. */
async function umTitulo(texto: string | RegExp) {
  expect(await screen.findByRole('heading', { level: 1, name: texto }, { timeout: 8000 })).toBeTruthy()
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
}

afterEach(() => {
  cleanup()
  vi.mocked(obterFicha).mockClear()
  window.history.pushState({}, '', '/')
})

describe('cada rota tem um título (h1) e o nome na aba', () => {
  const SEM_SESSAO: Acesso = { ...ENTROU, etapa: 'sem_sessao', usuario: null }

  it.each([
    ['/entrar', 'Entrar'],
    ['/entrar/definir-senha', 'Definir a senha de acesso'],
    ['/entrar/perdi-o-autenticador', 'Perdi o autenticador'],
  ])('%s', async (rota, titulo) => {
    abrir(rota, SEM_SESSAO)
    await umTitulo(titulo)
    expect(document.title).toBe(`${titulo} · Promo 360`)
  })

  it('recarregar a página volta para o mesmo endereço, com os filtros', async () => {
    // Ao recarregar, a sessão ainda não voltou: a rota manda para a entrada e guarda de onde veio.
    abrir('/painel/financeiro?periodo=mes-anterior&cliente=9', SEM_SESSAO)
    await umTitulo('Entrar')
    expect((window.history.state as { usr?: { de?: string } }).usr?.de).toBe('/painel/financeiro?periodo=mes-anterior&cliente=9')
  })

  it('/painel/financeiro aberto', async () => {
    abrir('/painel/financeiro')
    await umTitulo('Financeiro')
    expect(document.title).toBe('Financeiro · Promo 360')
  })

  it('/painel/financeiro carregando', async () => {
    vi.mocked(obterFicha).mockReturnValueOnce(new Promise(() => {}))
    abrir('/painel/financeiro')
    await umTitulo(/carregando/)
  })

  it('/painel/financeiro com erro', async () => {
    vi.mocked(obterFicha).mockRejectedValueOnce(new FalhaAoLerFicha('indisponivel', 'Tente de novo em instantes.'))
    abrir('/painel/financeiro')
    await umTitulo(/Não foi possível ler este painel/)
  })

  it('/painel/financeiro sem acesso: nem o título nem a aba dizem o nome', async () => {
    abrir('/painel/financeiro', { ...ENTROU, permissoes: leitorCom(1) })
    await umTitulo('você não tem acesso a este conteúdo')
    expect(document.title).toBe('Sem acesso · Promo 360')
  })

  it('/painel/nao-existe', async () => {
    abrir('/painel/nao-existe')
    await umTitulo(/Painel não encontrado/)
  })

  it('/administracao', async () => {
    abrir('/administracao')
    await umTitulo('Administração')
  })

  it('/dev/componentes', async () => {
    abrir('/dev/componentes', { ...ENTROU, permissoes: { situacao: 'pronto', permissoes: { ...DONO_DE_TESTE, perfil: 'dev' } } })
    await umTitulo('Catálogo de componentes')
  }, 15000)

  it('endereço que não existe: título, aba e a volta ao início', async () => {
    abrir('/qualquer-coisa')
    await umTitulo('Página não encontrada')
    expect(document.title).toBe('Página não encontrada · Promo 360')
    fireEvent.click(screen.getByRole('button', { name: 'Voltar ao início' }))
    await umTitulo('Visão geral')
    expect(window.location.pathname).toBe('/painel/visao-geral')
  })
})

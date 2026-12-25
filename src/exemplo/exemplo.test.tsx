import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import type { EstadoDasPermissoes } from '../auth/permissoes'
import { leitorCom, TUDO_LIBERADO } from '../auth/teste/permissoes'
import { Casca } from '../casca/Casca'
import { PAINEIS } from '../paineis/fichas'
import { PaginaPainel } from '../paineis/PaginaPainel'
import * as dados from './dadosDeExemplo'
import { AVISO_DE_EXEMPLO, definirModoDeExemplo, modoDeExemploLigado, ROTULO_DA_CHAVE } from './modo'

const DEV: EstadoDasPermissoes = {
  situacao: 'pronto',
  permissoes: { perfil: 'dev', paineis: PAINEIS.map((p) => p.n), dadosSensiveis: [], podeAdministrar: false, ativo: true },
}

function abrir(permissoes: EstadoDasPermissoes, rota = '/painel/gravacao') {
  const acesso: Acesso = {
    etapa: 'autenticado',
    usuario: { id: 'u1', email: 'pessoa@exemplo.com' },
    sessaoExpirada: false,
    erro: null,
    sair: async () => {},
    conferirDeNovo: async () => {},
    permissoes,
  }
  return render(
    <ContextoDeAcesso.Provider value={acesso}>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route element={<Casca />}>
            <Route path="painel/:slug" element={<PaginaPainel />} />
            <Route path="administracao" element={<p>administração</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

const chave = () => screen.queryByRole('switch', { name: ROTULO_DA_CHAVE })

afterEach(() => {
  cleanup()
  definirModoDeExemplo(false)
  localStorage.clear()
  sessionStorage.clear()
  vi.resetModules()
})

describe('modo de exemplo', () => {
  it('a chave só aparece para o perfil master', async () => {
    abrir(TUDO_LIBERADO)
    await screen.findByRole('heading', { level: 1, name: 'Gravação' })
    expect(chave()).toBeTruthy()
    cleanup()

    abrir(leitorCom(7))
    await screen.findByRole('heading', { level: 1, name: 'Gravação' })
    expect(chave()).toBeNull()
    cleanup()

    abrir(DEV)
    await screen.findByRole('heading', { level: 1, name: 'Gravação' })
    expect(chave()).toBeNull()
  })

  it('nasce desligada: sem faixa, sem marca e sem valor', async () => {
    const { container } = abrir(TUDO_LIBERADO)
    await screen.findByRole('heading', { level: 1, name: 'Gravação' })
    expect(chave()?.getAttribute('aria-checked')).toBe('false')
    expect(container.querySelector('[data-faixa-de-exemplo]')).toBeNull()
    expect(container.querySelector('[data-marca-de-exemplo]')).toBeNull()
    expect(container.querySelector('[data-valor]')).toBeNull()
    expect(container.textContent).not.toContain(AVISO_DE_EXEMPLO)
  })

  it('"Ver alertas" leva o foco ao título da seção "Alertas previstos"', async () => {
    abrir(TUDO_LIBERADO, '/painel/visao-geral')
    await screen.findByRole('heading', { level: 1, name: 'Visão geral' })
    fireEvent.click(chave()!)
    const titulo = screen.getByRole('heading', { level: 2, name: 'Alertas previstos' })
    titulo.scrollIntoView = vi.fn()
    fireEvent.click(await screen.findByRole('button', { name: 'Ver alertas' }))
    expect(titulo.scrollIntoView).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(titulo)
  })

  it('ligada: a faixa aparece na hora, os cartões ganham valor e a marca "exemplo"; desligada, tudo volta', async () => {
    const { container } = abrir(TUDO_LIBERADO)
    await screen.findByRole('heading', { level: 1, name: 'Gravação' })
    fireEvent.click(chave()!)
    expect(chave()?.getAttribute('aria-checked')).toBe('true')
    expect(screen.getByRole('status').textContent).toBe(AVISO_DE_EXEMPLO)

    await waitFor(() => expect(container.querySelectorAll('[data-cartao-numero] [data-valor]')).toHaveLength(5))
    for (const cartao of container.querySelectorAll('[data-cartao-numero]')) {
      expect(cartao.querySelector('[data-marca-de-exemplo]')?.textContent).toBe('exemplo')
      expect(cartao.textContent).toContain('Fonte: exemplo')
    }
    expect(container.querySelector('[data-tendencia-do-painel] [data-marca-de-exemplo]')).toBeTruthy()
    expect(container.querySelector('[data-saude-das-fontes] [data-marca-de-exemplo]')).toBeTruthy()

    fireEvent.click(chave()!)
    expect(container.querySelector('[data-faixa-de-exemplo]')).toBeNull()
    expect(container.querySelector('[data-marca-de-exemplo]')).toBeNull()
    expect(container.querySelector('[data-valor]')).toBeNull()
    expect(container.querySelectorAll('[data-cartao-numero] [data-vazio="aguardando-implantacao"]')).toHaveLength(5)
  })

  it('a Visão geral preenche a capa e a lista de atenção, tudo marcado', async () => {
    const { container } = abrir(TUDO_LIBERADO, '/painel/visao-geral')
    await screen.findByRole('heading', { level: 1, name: 'Visão geral' })
    expect(container.querySelector('[data-capa] [data-barra-de-meta]')?.getAttribute('data-estado')).toBe('aguardando-implantacao')
    expect(container.querySelector('[data-trilha]')?.getAttribute('data-estado')).toBe('aguardando-implantacao')
    expect(container.querySelectorAll('[data-capa] [data-area]')).toHaveLength(12)
    expect(container.querySelector('[data-capa] [data-area="gravacao"]')?.getAttribute('href')).toBe('/painel/gravacao')
    expect(container.querySelectorAll('[data-capa] [data-semaforo="cinza"]')).toHaveLength(12)

    fireEvent.click(chave()!)
    await waitFor(() => expect(container.querySelector('[data-capa] [data-barra-de-meta]')?.getAttribute('data-estado')).toBe('ok'))
    expect(container.querySelector('[data-trilha]')?.getAttribute('data-estado')).toBe('ok')
    expect(container.querySelectorAll('[data-capa] [data-marca-de-exemplo]')).toHaveLength(3)
    expect(container.querySelectorAll('[data-capa] [data-semaforo="cinza"]')).toHaveLength(0)
    expect(screen.getAllByText(/^Item de exemplo/).length).toBeGreaterThan(0)
  })

  it('a faixa acompanha a pessoa em toda tela da casca', async () => {
    abrir(TUDO_LIBERADO)
    await screen.findByRole('heading', { level: 1, name: 'Gravação' })
    fireEvent.click(chave()!)
    fireEvent.click(screen.getByRole('link', { name: 'Administração' }))
    expect(screen.getByText('administração')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe(AVISO_DE_EXEMPLO)
  })

  it('quem não é master não vê exemplo nem com a chave ligada por fora', async () => {
    definirModoDeExemplo(true)
    const { container } = abrir(leitorCom(7))
    await screen.findByRole('heading', { level: 1, name: 'Gravação' })
    expect(container.querySelector('[data-faixa-de-exemplo]')).toBeNull()
    expect(container.querySelector('[data-valor]')).toBeNull()
    await waitFor(() => expect(modoDeExemploLigado()).toBe(false))
  })

  it('não persiste: nada é gravado no navegador e a página recarregada nasce desligada', async () => {
    abrir(TUDO_LIBERADO)
    await screen.findByRole('heading', { level: 1, name: 'Gravação' })
    fireEvent.click(chave()!)
    expect(modoDeExemploLigado()).toBe(true)
    expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toMatch(/exemplo/i)
    // "Recarregar": o módulo é carregado de novo, como numa página nova.
    vi.resetModules()
    const novo = await import('./modo')
    expect(novo.modoDeExemploLigado()).toBe(false)
  })
})

describe('valores de exemplo', () => {
  it('o mesmo código dá sempre o mesmo número, e códigos diferentes dão números diferentes', () => {
    const a = dados.numeroDeExemplo('P07.E.01', 'quantidade')
    expect(dados.numeroDeExemplo('P07.E.01', 'quantidade').valor).toBe(a.valor)
    expect(dados.numeroDeExemplo('P07.E.02', 'quantidade').serie).not.toEqual(a.serie)
    expect(a.origem.fonte).toBe('exemplo')
    expect(a.serie).toHaveLength(12)
  })

  it('a natureza escolhe o formato; a parte preenchida fica entre 0 e 1', () => {
    expect(dados.numeroDeExemplo('x', 'dinheiro').formato).toBe('moeda-curta')
    expect(dados.numeroDeExemplo('x', 'percentual').formato).toBe('percentual')
    expect(dados.numeroDeExemplo('x', 'tempo').formato).toBe('dias-uteis')
    for (const natureza of ['dinheiro', 'percentual', 'quantidade', 'tempo'] as const) {
      const { proporcao } = dados.numeroDeExemplo('y', natureza)
      expect(proporcao).toBeGreaterThanOrEqual(0)
      expect(proporcao).toBeLessThanOrEqual(1)
    }
  })

  it('a jornada marca um só gargalo e a barra do mês fica abaixo da meta', () => {
    expect(dados.jornadaDeExemplo(14).filter((e) => e.gargalo)).toHaveLength(1)
    const mes = dados.barraDoMesDeExemplo()
    expect(mes.faturado + mes.garantido + mes.previsto).toBeLessThan(mes.meta)
  })
})

describe('gaveta no modo de exemplo', () => {
  it('mostra o mesmo valor do cartão clicado; sem exemplo, o estado vazio', async () => {
    abrir(TUDO_LIBERADO)
    await screen.findByRole('heading', { level: 1, name: 'Gravação' })
    fireEvent.click(chave()!)
    await waitFor(() => expect(document.querySelector('[data-cartao-numero] [data-valor]')).toBeTruthy())
    const cartao = document.querySelector('[data-cartao-numero]')!
    const valor = cartao.querySelector('[data-valor]')!.textContent
    fireEvent.click(cartao.querySelector('button')!)
    const gaveta = screen.getByRole('dialog')
    expect(gaveta.querySelector('[data-valor]')?.textContent).toBe(valor)
    expect(gaveta.querySelector('[data-vazio]')).toBeNull()

    fireEvent.click(chave()!)
    await waitFor(() => expect(screen.getByRole('dialog').querySelector('[data-vazio]')).toBeTruthy())
    expect(screen.getByRole('dialog').querySelector('[data-valor]')).toBeNull()
  })
})

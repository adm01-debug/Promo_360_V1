import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { axe } from 'vitest-axe'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import * as permissoes from '../auth/permissoes'
import { TUDO_LIBERADO } from '../auth/teste/permissoes'
import { Casca } from '../casca/Casca'
import { ativarPeloTeclado } from '../design/teste/teclado'
import { PAINEIS, validarFicha, type Ficha } from './fichas'
import { MoldeDePainel } from './MoldeDePainel'
import { PaginaPainel } from './PaginaPainel'

const acesso: Acesso = {
  etapa: 'autenticado',
  usuario: { id: 'u1', email: 'pessoa@exemplo.com' },
  sessaoExpirada: false,
  erro: null,
  sair: async () => {},
  conferirDeNovo: async () => {},
  permissoes: TUDO_LIBERADO,
}

function fichaDe(n: number): Ficha {
  const caminho = new URL(`../../docs/paineis/fichas/${String(n).padStart(2, '0')}.json`, `file://${process.cwd()}/src/paineis/`)
  return validarFicha(JSON.parse(readFileSync(caminho, 'utf8')))
}

function abrir(rota: string) {
  return render(
    <ContextoDeAcesso.Provider value={acesso}>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route element={<Casca />}>
            <Route path="painel/:slug" element={<PaginaPainel />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

function molde(ficha: Ficha, estado?: 'historico-em-formacao') {
  return render(
    <MemoryRouter>
      <MoldeDePainel ficha={ficha} estado={estado} />
    </MemoryRouter>,
  )
}

/** Classes que pintam o tom `ok` (verde). Nenhuma pode aparecer enquanto não há dado. */
const TOM_OK = /\b(?:bg|text|border)-ok\b|\b(?:bg-ok-fundo|text-ok-texto)\b/

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('molde único nos 13 painéis', () => {
  it.each(PAINEIS.map((p) => [p.slug, p.nome, p.n] as const))(
    '/painel/%s: título, cinco cartões, nenhum dígito e nenhum tom ok',
    async (slug, nome, n) => {
      const { container } = abrir(`/painel/${slug}`)
      expect(await screen.findByRole('heading', { level: 1, name: nome })).toBeTruthy()

      const ficha = fichaDe(n)
      const cartoes = [...container.querySelectorAll('[data-cartao-numero]')]
      expect(cartoes).toHaveLength(Math.min(ficha.entrada.length, 5))
      // Nenhum valor: o único dígito que pode aparecer é o do próprio texto da ficha
      // (nome e definição do número, como "próximas 13 semanas", e o nome da fonte prevista, como "DP V3").
      cartoes.forEach((cartao, i) => {
        const numero = ficha.entrada[i]!
        const fonte = cartao.querySelector('[data-fonte-prevista]')?.textContent ?? ''
        if (fonte) expect(ficha.fontes[0]).toContain(fonte.replace('· virá de ', ''))
        const semOTextoDaFicha = (cartao.textContent ?? '').replace(numero.nome, '').replace(numero.o_que_e, '').replace(fonte, '')
        expect(semOTextoDaFicha, semOTextoDaFicha).not.toMatch(/\d/)
        expect(cartao.querySelector('[data-valor]')).toBeNull()
        expect(cartao.querySelector('[data-meta]')).toBeNull()
        expect(cartao.querySelector('[data-vazio="aguardando-implantacao"]')).toBeTruthy()
        // O lugar do gráfico fica reservado em traço fantasma, e nada de exemplo aparece.
        expect(cartao.querySelector('[data-lugar-reservado] [data-silhueta]')).toBeTruthy()
        expect(cartao.querySelector('[data-marca-de-exemplo]')).toBeNull()
      })
      expect(container.querySelector('[data-saudacao]')?.textContent).toMatch(/^(Bom dia|Boa tarde|Boa noite)$/)
      expect(container.querySelector('[data-faixa-de-exemplo]')).toBeNull()
      expect(container.querySelector('[data-capa]') !== null).toBe(n === 1)
      expect(container.querySelector('[data-alertas-do-painel]') !== null).toBe(n !== 1)
      expect(container.querySelector('[data-tendencia-do-painel] [data-silhueta="linha"]')).toBeTruthy()
      expect(container.querySelector('[data-saude-das-fontes]')).toBeTruthy()

      const pagina = container.querySelector('[data-painel]')!
      for (const elemento of [pagina, ...pagina.querySelectorAll('*')]) {
        expect(elemento.getAttribute('class') ?? '', elemento.outerHTML.slice(0, 120)).not.toMatch(TOM_OK)
      }

      // "Precisa da sua atenção" só existe na Visão geral.
      expect(screen.queryAllByRole('heading', { name: 'Precisa da sua atenção' })).toHaveLength(n === 1 ? 1 : 0)
      expect(screen.getByRole('heading', { name: 'Números de entrada' })).toBeTruthy()
      expect(screen.getByRole('heading', { name: 'Indicadores por pergunta' })).toBeTruthy()
      expect(screen.getByRole('heading', { name: 'Alertas previstos' })).toBeTruthy()
      expect(container.querySelectorAll('[data-familia]')).toHaveLength(ficha.familias.length)
    },
  )

  it('painel não liberado mostra "sem permissão" e não revela o nome nem o conteúdo', () => {
    vi.spyOn(permissoes, 'podeVerPainel').mockReturnValue(false)
    const { container } = abrir('/painel/financeiro')
    expect(screen.getByText('você não tem acesso a este conteúdo')).toBeTruthy()
    expect(container.querySelector('[data-vazio="sem-permissao"]')).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('você não tem acesso a este conteúdo')
    expect(container.querySelector('[data-painel]')).toBeNull()
    expect(container.querySelector('main')?.textContent).not.toContain('Financeiro')
  })

  it('endereço de painel desconhecido não abre ficha nenhuma', () => {
    abrir('/painel/nao-existe')
    expect(screen.getByText('Painel não encontrado.')).toBeTruthy()
  })
})

describe('MoldeDePainel', () => {
  const ficha = fichaDe(7)

  it('mostra no máximo cinco números; os demais ficam atrás de "ver todos"', () => {
    const { container } = molde(ficha)
    expect(ficha.entrada.length).toBeGreaterThan(5)
    expect(container.querySelectorAll('[data-cartao-numero]')).toHaveLength(5)
    const verTodos = screen.getByRole('button', { name: `Ver todos os ${ficha.entrada.length} números` })
    expect(verTodos.getAttribute('aria-expanded')).toBe('false')
    ativarPeloTeclado(verTodos, 'Enter')
    expect(container.querySelectorAll('[data-cartao-numero]')).toHaveLength(ficha.entrada.length)
    expect(screen.getByRole('button', { name: 'Mostrar só os cinco primeiros' }).getAttribute('aria-expanded')).toBe('true')
  })

  it('ficha com cinco números ou menos não tem "ver todos"', () => {
    molde(fichaDe(5))
    expect(screen.queryByRole('button', { name: /Ver todos/ })).toBeNull()
  })

  it('as famílias começam fechadas e abrem a tabela, com a meta em branco em cada linha', () => {
    molde(ficha)
    expect(screen.queryByRole('table')).toBeNull()
    const familia = ficha.familias[0]!
    const botao = screen.getByRole('button', { name: new RegExp(familia.pergunta.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) })
    expect(botao.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(botao)
    const tabela = screen.getByRole('table', { name: familia.pergunta })
    expect(within(tabela).getAllByRole('row')).toHaveLength(familia.indicadores.length + 1)
    expect(within(tabela).getAllByText('meta a definir')).toHaveLength(familia.indicadores.length)
    expect(tabela.textContent).not.toMatch(/\b0\b/)
  })

  it('clique no cartão abre a gaveta com definição, meta em branco e origem; Esc fecha', () => {
    molde(ficha)
    const numero = ficha.entrada[0]!
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${numero.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }))
    const gaveta = screen.getByRole('dialog', { name: numero.nome })
    expect(within(gaveta).getByText(numero.o_que_e)).toBeTruthy()
    // O código fica no fim da gaveta, não no subtítulo.
    expect(within(gaveta).getByText('Código no catálogo: P07.E.01')).toBeTruthy()
    expect(gaveta.querySelector('header')?.textContent).not.toMatch(/P\d\d\./)
    expect(gaveta.tabIndex).toBe(-1)
    expect(within(gaveta).getByText('meta a definir')).toBeTruthy()
    expect(within(gaveta).getByText(/fonte: aguardando implantação/)).toBeTruthy()
    fireEvent.keyDown(gaveta, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('clique na linha da tabela abre a gaveta do indicador', () => {
    molde(ficha)
    fireEvent.click(screen.getAllByRole('button', { expanded: false })[1]!)
    const tabela = screen.getByRole('table')
    fireEvent.click(within(tabela).getAllByRole('button').find((b) => b.closest('tbody'))!)
    expect(within(screen.getByRole('dialog')).getByText(/P07\.F1\.I01/)).toBeTruthy()
  })

  it('endereço com um código que não é do painel abre a gaveta dizendo isso, sem inventar', () => {
    render(
      <MemoryRouter initialEntries={['/?detalhe=P99.E.01']}>
        <MoldeDePainel ficha={ficha} />
      </MemoryRouter>,
    )
    expect(within(screen.getByRole('dialog')).getByText('Este indicador não faz parte deste painel.')).toBeTruthy()
  })

  it('estado "histórico em formação" aparece em todos os cartões', () => {
    const { container } = molde(ficha, 'historico-em-formacao')
    expect(container.querySelectorAll('[data-cartao-numero] [data-vazio="historico-em-formacao"]')).toHaveLength(5)
  })

  it('os alertas previstos aparecem com o canal em cinza', () => {
    const { container } = molde(fichaDe(11))
    expect(container.querySelectorAll('[data-alertas]').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/^Chega: /).length).toBeGreaterThan(0)
  })

  it.each([1, 7, 12])('painel %i sem violação de acessibilidade', async (n) => {
    const { container } = render(
      <MemoryRouter>
        <main>
          <MoldeDePainel ficha={fichaDe(n)} />
        </main>
      </MemoryRouter>,
    )
    const resultado = await axe(container, { rules: { 'color-contrast': { enabled: false } } })
    expect(resultado.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((x) => x.html.slice(0, 140)).join(' | ')})`)).toEqual([])
  }, 30_000)
})

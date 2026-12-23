import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import Catalogo from './Catalogo'
import { FAIXA_DE_AVISO } from './demonstracoes'

afterEach(() => {
  cleanup()
  delete document.documentElement.dataset.tema
  localStorage.clear()
})

/** Os 19 componentes da seção 3.5 da espinha. */
const DA_ESPINHA = [
  'CartaoNumero',
  'Semaforo',
  'Pilula',
  'FaixaPrevisao',
  'ListaAtencao',
  'TabelaIndicadores',
  'LinhaDoDia',
  'LinhaDoPedido',
  'Cascata',
  'BarraEtapas',
  'MapaCalor',
  'Tendencia',
  'ComparacaoLadoALado',
  'SeloOrigem',
  'EstadoVazio',
  'Gaveta',
  'SeletorEmpresa',
  'SeletorPeriodo',
  'MigalhasNivel',
]

describe('catálogo interno de componentes', () => {
  it('tem uma seção para cada um dos 19 componentes da espinha', () => {
    const { container } = render(<Catalogo />)
    const secoes = [...container.querySelectorAll('[data-componente]')].map((s) => s.getAttribute('data-componente'))
    expect(DA_ESPINHA).toHaveLength(19)
    for (const componente of DA_ESPINHA) expect(secoes, componente).toContain(componente)
  })

  it('traz a faixa fixa avisando que não são números da empresa', () => {
    render(<Catalogo />)
    expect(screen.getByRole('note').textContent).toBe('demonstração de componentes — não são números da empresa')
    expect(FAIXA_DE_AVISO).toBe('demonstração de componentes — não são números da empresa')
  })

  it('usuário sem perfil dev recebe EstadoVazio "sem permissão", sem nenhum componente', () => {
    const { container } = render(<Catalogo podeVer={false} />)
    expect(screen.getByText('você não tem acesso a este conteúdo')).toBeTruthy()
    expect(container.querySelectorAll('[data-componente]')).toHaveLength(0)
    expect(screen.queryByRole('note')).toBeNull()
  })

  it('o botão de tema troca o tema e mantém aria-pressed', () => {
    render(<Catalogo />)
    const tema = screen.getByRole('button', { name: 'Tema escuro' })
    expect(tema.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(tema)
    expect(document.documentElement.dataset.tema).toBe('escuro')
    expect(tema.getAttribute('aria-pressed')).toBe('true')
  })

  it('abre a gaveta em cada estado', () => {
    render(<Catalogo />)
    fireEvent.click(screen.getByRole('button', { name: 'abrir a gaveta: sem-permissao' }))
    expect(screen.getByRole('dialog', { name: 'Indicador de demonstração A' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Fechar o detalhe' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('só usa nomes neutros: nada que pareça cliente, pedido ou pessoa de verdade', () => {
    const { container } = render(<Catalogo />)
    const texto = container.textContent ?? ''
    expect(texto).not.toMatch(/Promo Brindes|Ltda|S\.A\.|CNPJ|pedido nº|@promobrindes/i)
    expect(texto).toMatch(/Sistema A/)
    expect(texto).toMatch(/Indicador de demonstração/)
  })

  it.each(['claro', 'escuro'] as const)('página inteira sem violação de acessibilidade (tema %s)', async (tema) => {
    document.documentElement.dataset.tema = tema
    const { container } = render(<Catalogo />)
    // O catálogo repete o mesmo componente em vários estados, então a mesma região aparece mais de uma vez
    // ("landmark-unique"); numa tela de verdade cada uma aparece uma vez só. Contraste: conferir-contraste.ts.
    const resultado = await axe(container, {
      rules: { 'color-contrast': { enabled: false }, 'landmark-unique': { enabled: false } },
    })
    expect(resultado.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')})`)).toEqual([])
  }, 30_000)
})

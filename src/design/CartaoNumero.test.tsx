import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { CartaoNumero } from './CartaoNumero'
import { ESTADOS_DO_DADO, tomDaComparacao } from './estado'
import { ativarPeloTeclado, focaveis } from './teste/teclado'

afterEach(cleanup)

const base = { codigo: 'P00.E.01', rotulo: 'Indicador de demonstração', formato: 'inteiro' as const }
const origem = { fonte: 'Sistema A', atualizadoEm: '2026-12-23T16:00:00Z' }

describe('CartaoNumero', () => {
  it('valor={null} mostra "sem dado" e não mostra comparação nem meta', () => {
    const { container } = render(
      <CartaoNumero
        {...base}
        valor={null}
        estado="ok"
        comparacao={{ valor: 14, rotulo: 'contra o mês anterior', sentido: 'maior-melhor' }}
        meta="sua-meta"
        mediana={10}
        miniatura={<svg data-testid="mini" />}
      />,
    )
    expect(screen.getByText('sem dado')).toBeTruthy()
    expect(container.querySelector('[data-comparacao]')).toBeNull()
    expect(container.querySelector('[data-meta]')).toBeNull()
    expect(screen.queryByTestId('mini')).toBeNull()
    expect(container.querySelector('[data-valor]')).toBeNull()
    expect(container.textContent).not.toMatch(/\d/)
    expect(container.innerHTML).not.toMatch(/ok-texto|ok-fundo/)
  })

  it('estado diferente de `ok` não mostra o número, mesmo que ele venha', () => {
    for (const estado of ESTADOS_DO_DADO.filter((e) => e !== 'ok')) {
      const { container, unmount } = render(<CartaoNumero {...base} valor={1234} estado={estado} />)
      expect(container.querySelector('[data-valor]')).toBeNull()
      expect(container.textContent).not.toContain('1.234')
      expect(container.querySelector(`[data-estado="${estado}"]`)).not.toBeNull()
      unmount()
    }
  })

  it('com dado mostra o valor, a unidade menor, a mediana e a origem com a hora', () => {
    const { container } = render(
      <CartaoNumero {...base} formato="moeda-curta" valor={1284530} mediana={980000} estado="ok" origem={origem} />,
    )
    expect(container.querySelector('[data-valor]')?.textContent).toBe('1,28')
    expect(container.textContent).toContain('mi')
    expect(container.textContent).toContain('mediana')
    expect(screen.getByText('Sistema A')).toBeTruthy()
    expect(container.querySelector('time')).not.toBeNull()
  })

  it('meta="sua-meta" mostra "meta a definir"; com meta mostra o alvo e o percentual atingido', () => {
    render(<CartaoNumero {...base} valor={50} estado="ok" meta="sua-meta" />)
    expect(screen.getByText('meta a definir').className).toContain('text-cinza-texto')
    cleanup()
    const { container } = render(<CartaoNumero {...base} valor={50} estado="ok" meta={{ alvo: 100, atingido: 50 }} />)
    expect(container.querySelector('[data-meta]')?.textContent).toContain('100')
    expect(container.querySelector('[data-meta]')?.textContent).toContain('50% atingido')
  })

  it('valor longo: a linha quebra e a coluna do valor não encolhe, para não cobrir a meta', () => {
    const { container } = render(
      <CartaoNumero codigo="P01.E.01" rotulo="Faturamento" valor={123456789} formato="moeda" estado="ok" meta={{ alvo: 100, atingido: 50 }} />,
    )
    const coluna = container.querySelector('[data-valor]')!.closest('p')!.parentElement!
    expect(coluna.className).toContain('min-w-min')
    expect(coluna.parentElement!.className).toContain('flex-wrap')
    expect(coluna.parentElement!.contains(container.querySelector('[data-meta]'))).toBe(true)
  })

  it('sentido="menor-melhor" com alta usa tom crítico', () => {
    const { container } = render(
      <CartaoNumero
        {...base}
        valor={50}
        estado="ok"
        comparacao={{ valor: 14, rotulo: 'contra o mês anterior', sentido: 'menor-melhor' }}
      />,
    )
    expect(container.querySelector('[data-comparacao="critico"]')?.textContent).toContain('+14,0%')
    expect(screen.getByText('contra o mês anterior', { exact: false })).toBeTruthy()
    expect(tomDaComparacao(14, 'menor-melhor')).toBe('critico')
    expect(tomDaComparacao(-14, 'menor-melhor')).toBe('ok')
    expect(tomDaComparacao(14, 'maior-melhor')).toBe('ok')
    expect(tomDaComparacao(-14, 'maior-melhor')).toBe('critico')
    expect(tomDaComparacao(14, 'neutro')).toBe('cinza')
    expect(tomDaComparacao(0, 'maior-melhor')).toBe('cinza')
  })

  it('cartão estreito: a largura medida é a do cartão, o minigráfico desce e o rótulo fica em duas linhas', () => {
    const { container } = render(
      <CartaoNumero {...base} formato="moeda-curta" valor={1284530} estado="ok" miniatura={<svg data-testid="mini" />} />,
    )
    const cabecalho = container.querySelector('[data-cabecalho]')
    expect(cabecalho?.className).toContain('[container-type:inline-size]')
    expect(cabecalho?.className).toContain('flex-wrap')

    // Estreito (padrão): linha própria, alinhada ao texto. Só volta para o lado com largura no cartão.
    const miniatura = container.querySelector('[data-miniatura]')
    expect(miniatura?.parentElement).toBe(cabecalho)
    expect(miniatura?.className).toContain('basis-full')
    expect(miniatura?.className).toContain('shrink-0')
    expect(miniatura?.className).toContain('[@container(min-width:19rem)]:basis-auto')
    expect(miniatura?.className).not.toMatch(/(^|\s)(sm|md|lg|xl|2xl):/)
    expect(miniatura?.contains(screen.getByTestId('mini'))).toBe(true)

    // O texto pode encolher sem vazar (min-w-0) e o ícone não encolhe.
    expect(cabecalho?.querySelector(':scope > div:not([data-miniatura])')?.className).toContain('min-w-0')
    expect(cabecalho?.querySelector(':scope > span[aria-hidden]')?.className).toContain('shrink-0')
    expect(container.querySelector('[data-valor]')?.parentElement?.className).toContain('flex-wrap')

    const rotulo = container.querySelector('[data-rotulo]')
    expect(rotulo?.className).toContain('line-clamp-2')
    expect(rotulo?.getAttribute('title')).toBe(base.rotulo)
  })

  it('teclado: Enter e Espaço chamam `aoAbrir` (botão nativo, alcançável com Tab)', () => {
    const aoAbrir = vi.fn()
    render(<CartaoNumero {...base} valor={50} estado="ok" aoAbrir={aoAbrir} />)
    const botao = screen.getByRole('button', { name: /Indicador de demonstração/ })
    expect(focaveis()).toContain(botao)
    ativarPeloTeclado(botao, 'Enter')
    ativarPeloTeclado(botao, ' ')
    expect(aoAbrir).toHaveBeenCalledTimes(2)
  })

  it('sem `aoAbrir` não há botão; sem origem diz que a fonte não está ligada', () => {
    render(<CartaoNumero {...base} valor={50} estado="ok" />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('fonte: aguardando implantação')).toBeTruthy()
  })
})

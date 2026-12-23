import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { ComparacaoLadoALado, type PessoaComparada } from './ComparacaoLadoALado'

afterEach(cleanup)

const pessoa = (n: number, valor: number | null = n * 10): PessoaComparada => ({
  id: `p${n}`,
  nome: `Pessoa ${String.fromCharCode(64 + n)}`,
  valor,
  posicao: valor === null ? null : n,
  faixa: null,
})

const base = {
  indicador: { codigo: 'P00.F1.I01', nome: 'Indicador de demonstração', sentido: 'maior-melhor' as const },
  grupo: { nome: 'Grupo de demonstração', tamanho: 12, amostra: 240 },
  pessoas: [pessoa(1), pessoa(2), pessoa(3)],
  media: 25,
  melhor: 60,
  formato: 'inteiro' as const,
  estado: 'ok' as const,
}

describe('ComparacaoLadoALado', () => {
  it('grupo grande e amostra suficiente mostram a posição recebida', () => {
    const { container } = render(<ComparacaoLadoALado {...base} />)
    expect([...container.querySelectorAll('[data-posicao]')].map((p) => p.textContent)).toEqual(['1º de 12', '2º de 12', '3º de 12'])
    expect(container.querySelector('[data-grupo-pequeno]')).toBeNull()
    expect(container.textContent).toContain('grupo de 12')
    expect(container.textContent).toContain('amostra de 240')
  })

  it('grupo de 4 pessoas não mostra posição e mostra o aviso', () => {
    const { container } = render(<ComparacaoLadoALado {...base} grupo={{ ...base.grupo, tamanho: 4 }} />)
    expect(container.querySelectorAll('[data-posicao]')).toHaveLength(0)
    expect(screen.getByText('grupo pequeno: sem posição')).toBeTruthy()
  })

  it('amostra 19 não mostra posição', () => {
    const { container } = render(<ComparacaoLadoALado {...base} grupo={{ ...base.grupo, amostra: 19 }} />)
    expect(container.querySelectorAll('[data-posicao]')).toHaveLength(0)
    expect(screen.getByText('grupo pequeno: sem posição')).toBeTruthy()
    cleanup()
    const noLimite = render(<ComparacaoLadoALado {...base} grupo={{ ...base.grupo, tamanho: 5, amostra: 20 }} />)
    expect(noLimite.container.querySelectorAll('[data-posicao]')).toHaveLength(3)
  })

  it('cinco pessoas na entrada geram erro de propriedade (máximo 4)', () => {
    const silencio = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<ComparacaoLadoALado {...base} pessoas={[1, 2, 3, 4, 5].map((n) => pessoa(n))} />)).toThrow(/máximo 4/)
    expect(() => render(<ComparacaoLadoALado {...base} pessoas={[pessoa(1)]} />)).toThrow(/de 2 a 4/)
    silencio.mockRestore()
  })

  it('pessoa com `valor` nulo aparece como "sem dado" e fica fora da ordenação', () => {
    const { container } = render(<ComparacaoLadoALado {...base} pessoas={[pessoa(1, null), pessoa(2), pessoa(3)]} />)
    const ordem = [...container.querySelectorAll('[data-pessoa]')].map((li) => li.getAttribute('data-pessoa'))
    expect(ordem).toEqual(['p2', 'p3', 'p1'])
    const semDado = container.querySelector('[data-pessoa="p1"]')!
    expect(semDado.textContent).toContain('sem dado')
    expect(semDado.querySelector('[data-posicao]')).toBeNull()
    expect(semDado.querySelector('[data-valor]')).toBeNull()
  })

  it('posição nula mostra a faixa recebida; o componente não calcula posição', () => {
    const { container } = render(
      <ComparacaoLadoALado {...base} pessoas={[{ ...pessoa(1), posicao: null, faixa: 'terço superior' }, pessoa(2)]} />,
    )
    expect(container.querySelector('[data-pessoa="p1"] [data-faixa]')?.textContent).toBe('terço superior')
    expect(container.querySelector('[data-pessoa="p1"] [data-posicao]')).toBeNull()
  })

  it('traz a marca fixa de visão individual e nenhuma cor de vencedor ou perdedor', () => {
    const { container } = render(<ComparacaoLadoALado {...base} />)
    expect(screen.getByText('visão individual: não exibir em tela coletiva')).toBeTruthy()
    expect(container.innerHTML).not.toMatch(/ok-|critico-|ambar-|destaque/)
  })

  it('sem permissão não mostra pessoa nem valor', () => {
    const { container } = render(<ComparacaoLadoALado {...base} estado="sem-permissao" />)
    expect(container.querySelectorAll('[data-pessoa]')).toHaveLength(0)
    expect(container.textContent).not.toContain('Pessoa A')
  })
})

import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Esqueleto } from './Esqueleto'
import { EstadoVazio } from './EstadoVazio'
import { contaAPartirDe, TIPOS_DE_VAZIO } from './textosDeEstado'

afterEach(cleanup)

describe('EstadoVazio', () => {
  it('renderiza as cinco variantes com o texto de cada uma', () => {
    const esperado = {
      'sem-dado': 'sem dado',
      'aguardando-implantacao': 'aguardando implantação',
      'historico-em-formacao': 'histórico em formação',
      'sem-permissao': 'você não tem acesso a este conteúdo',
      erro: 'não foi possível carregar',
    }
    expect(TIPOS_DE_VAZIO).toHaveLength(5)
    for (const tipo of TIPOS_DE_VAZIO) {
      const { container, unmount } = render(<EstadoVazio tipo={tipo} />)
      expect(screen.getByText(esperado[tipo])).toBeTruthy()
      expect(container.querySelector(`[data-vazio="${tipo}"]`)?.className).toContain('text-cinza-texto')
      unmount()
    }
  })

  it('"aguardando implantação" explica o motivo; "histórico em formação" aceita a data de início', () => {
    render(<EstadoVazio tipo="aguardando-implantacao" />)
    expect(screen.getByText('o sistema de origem ainda não entrega este número')).toBeTruthy()
    cleanup()
    render(<EstadoVazio tipo="historico-em-formacao" detalhe={contaAPartirDe('02/01/2027')} />)
    expect(screen.getByText('conta a partir de 02/01/2027')).toBeTruthy()
  })

  it('a variante `sem-permissao` não renderiza `children`, nem contagem', () => {
    render(
      <EstadoVazio tipo="sem-permissao">
        <p>3 itens escondidos</p>
      </EstadoVazio>,
    )
    expect(screen.queryByText('3 itens escondidos')).toBeNull()
    cleanup()
    render(
      <EstadoVazio tipo="sem-dado">
        <p>nota complementar</p>
      </EstadoVazio>,
    )
    expect(screen.getByText('nota complementar')).toBeTruthy()
  })

  it('`erro` tem role="alert" e oferece "tentar de novo"', () => {
    const aoAcionar = vi.fn()
    render(<EstadoVazio tipo="erro" acao={{ aoAcionar }} />)
    expect(screen.getByRole('alert').textContent).toContain('não foi possível carregar')
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(aoAcionar).toHaveBeenCalledTimes(1)
  })

  it('carregando tem role="status"', () => {
    render(<EstadoVazio tipo="carregando" titulo="Carregando o painel" />)
    expect(screen.getByRole('status').textContent).toContain('Carregando o painel')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('nenhuma variante usa verde nem a cor de destaque', () => {
    for (const tipo of TIPOS_DE_VAZIO) {
      const { container, unmount } = render(<EstadoVazio tipo={tipo} />)
      expect(container.innerHTML).not.toMatch(/ok-|destaque/)
      unmount()
    }
  })
})

describe('Esqueleto', () => {
  it('tem as três formas, role="status" e para de piscar com movimento reduzido', () => {
    for (const forma of ['linha', 'numero', 'cartao'] as const) {
      const { container, unmount } = render(<Esqueleto forma={forma} />)
      expect(screen.getByRole('status')).toBeTruthy()
      expect(container.querySelector(`[data-esqueleto="${forma}"]`)).not.toBeNull()
      expect(container.innerHTML).toContain('motion-reduce:animate-none')
      unmount()
    }
  })
})

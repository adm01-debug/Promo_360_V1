// As peças compartilhadas criadas pelo plano de design (docs/auditoria-design/PLANO-150.md).
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Campo } from './Campo'
import { EstadoVazio } from './EstadoVazio'
import type { CorDoSemaforo } from './estado'
import { horaCheia, moedaCurta, partesDoValor, percentual, variacao } from './formato'
import { LinkDeTexto } from './LinkDeTexto'
import { Semaforo } from './Semaforo'

afterEach(cleanup)

describe('Campo', () => {
  it('com erro, a entrada fica inválida e aponta para o texto do erro e para a regra', () => {
    render(<Campo rotulo="Nome" valor="" aoMudar={vi.fn()} erro="Informe o nome." aria-describedby="regra" />)
    const entrada = screen.getByLabelText('Nome')
    expect(entrada.getAttribute('aria-invalid')).toBe('true')
    expect(entrada.getAttribute('aria-describedby')).toBe(`regra ${screen.getByText('Informe o nome.').id}`)
  })
  it('sem erro, nada é anunciado', () => {
    render(<Campo rotulo="Nome" valor="" aoMudar={vi.fn()} />)
    expect(screen.getByLabelText('Nome').hasAttribute('aria-invalid')).toBe(false)
    expect(screen.getByLabelText('Nome').hasAttribute('aria-describedby')).toBe(false)
  })
})

describe('EstadoVazio como título da página', () => {
  it('nivel="h1" expõe o título; sem ele, é texto comum', () => {
    render(<EstadoVazio tipo="erro" tamanho="pagina" nivel="h1" />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('não foi possível carregar')
    cleanup()
    render(<EstadoVazio tipo="erro" tamanho="pagina" />)
    expect(screen.queryByRole('heading')).toBeNull()
  })
})

describe('Semaforo compacto', () => {
  it('cada estado tem uma forma, além da cor e do texto', () => {
    const cores: CorDoSemaforo[] = ['verde', 'amarelo', 'vermelho', 'cinza']
    const formas = cores.map((cor) => {
      const { container } = render(<Semaforo cor={cor} compacto />)
      expect(container.querySelector('.sr-only')?.textContent).toBeTruthy()
      return container.querySelector('svg')?.innerHTML
    })
    expect(new Set(formas).size).toBe(4)
  })
})

describe('LinkDeTexto', () => {
  it('é ligação com `para` e botão com `aoClicar`', () => {
    render(
      <MemoryRouter>
        <LinkDeTexto para="/entrar">voltar</LinkDeTexto>
        <LinkDeTexto aoClicar={vi.fn()}>pedir</LinkDeTexto>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'voltar' }).getAttribute('href')).toBe('/entrar')
    expect(screen.getByRole('button', { name: 'pedir' })).toBeTruthy()
  })
})

describe('sinal de menos e hora cheia', () => {
  it('todo número negativo usa o mesmo sinal, e o prefixo continua separado do número', () => {
    const limpo = (t: string) => t.replace(/\u00a0/g, ' ')
    expect(limpo(moedaCurta(-1200))).toBe('−R$ 1,2 mil')
    expect(percentual(-3.2)).toBe('−3,2%')
    expect(variacao(-3.2)).toBe('−3,2%')
    expect(partesDoValor(moedaCurta(-1200))).toEqual({ prefixo: 'R$', numero: '−1,2', unidade: 'mil' })
    expect(horaCheia(8)).toBe('8 h')
  })
})

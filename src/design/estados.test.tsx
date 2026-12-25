import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { Pilula } from './Pilula'
import { Semaforo } from './Semaforo'
import { SeloOrigem } from './SeloOrigem'
import type { CorDoSemaforo, Tom } from './estado'

afterEach(cleanup)

describe('Pilula', () => {
  it('cada tom tem texto além da cor', () => {
    const tons: Tom[] = ['neutro', 'cinza', 'ok', 'ambar', 'critico', 'destaque']
    for (const tom of tons) {
      const { container, unmount } = render(<Pilula tom={tom}>{`estado ${tom}`}</Pilula>)
      expect(container.textContent).toBe(`estado ${tom}`)
      expect(container.querySelector(`[data-tom="${tom}"]`)).not.toBeNull()
      unmount()
    }
  })

  it('o ícone é decoração: o texto continua sendo a informação', () => {
    const { container } = render(
      <Pilula tom="ambar" icone="atencao">
        gargalo
      </Pilula>,
    )
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(screen.getByText('gargalo')).toBeTruthy()
  })
})

describe('Semaforo', () => {
  it('cor indefinida renderiza cinza e o texto "sem dado"', () => {
    const { container } = render(<Semaforo />)
    expect(container.querySelector('[data-semaforo="cinza"]')).not.toBeNull()
    expect(screen.getByText('sem dado')).toBeTruthy()
  })

  it('cor desconhecida ou nula também cai em cinza, mesmo com rótulo de estado', () => {
    const { container } = render(
      <>
        <Semaforo cor={null} rotulo="saudável" />
        <Semaforo cor={'azul' as CorDoSemaforo} rotulo="tudo certo" desde="2026-12-01T12:00:00Z" />
      </>,
    )
    expect(container.querySelectorAll('[data-semaforo="cinza"]')).toHaveLength(2)
    expect(screen.getAllByText('sem dado')).toHaveLength(2)
    expect(screen.queryByText('saudável')).toBeNull()
    expect(container.textContent).not.toMatch(/há \d/)
  })

  it('cada cor traz ícone e texto, nunca só a cor', () => {
    const cores: CorDoSemaforo[] = ['verde', 'amarelo', 'vermelho', 'cinza']
    const textos = cores.map((cor) => {
      const { container, unmount } = render(<Semaforo cor={cor} />)
      const texto = container.textContent ?? ''
      expect(texto.trim().length).toBeGreaterThan(0)
      expect(container.querySelector('svg')).not.toBeNull()
      unmount()
      return texto
    })
    expect(new Set(textos).size).toBe(4)
  })

  it('mostra desde quando, e o ponto compacto mantém o texto para leitor de tela', () => {
    const agora = new Date('2026-12-23T17:00:00Z')
    render(<Semaforo cor="amarelo" rotulo="fila alta" desde="2026-12-23T14:00:00Z" agora={agora} />)
    expect(screen.getByText('fila alta')).toBeTruthy()
    expect(screen.getByText('· há 3 h')).toBeTruthy()
    cleanup()

    const { container } = render(<Semaforo cor="vermelho" compacto />)
    expect(container.querySelector('.sr-only')?.textContent).toBe('crítico')
    expect(container.querySelector('[title="crítico"]')).not.toBeNull()
  })
})

describe('SeloOrigem', () => {
  const agora = new Date('2026-12-23T17:00:00Z')

  it('sem fonte não mostra hora inventada', () => {
    const { container } = render(<SeloOrigem atualizadoEm="2026-12-23T16:00:00Z" agora={agora} />)
    expect(screen.getByText('fonte: aguardando implantação')).toBeTruthy()
    expect(container.querySelector('time')).toBeNull()
    expect(container.textContent).not.toMatch(/\d/)
  })

  it('com fonte mostra o sistema dono e há quanto tempo atualizou', () => {
    const { container } = render(<SeloOrigem fonte="Sistema A" atualizadoEm="2026-12-23T16:55:00Z" agora={agora} />)
    expect(screen.getByText('Sistema A')).toBeTruthy()
    expect(container.querySelector('time')?.textContent).toBe('atualizado há 5 min')
    expect(screen.queryByText('desatualizado')).toBeNull()
  })

  it('com fonte e sem hora diz que não há hora, sem inventar', () => {
    const { container } = render(<SeloOrigem fonte="Sistema A" />)
    expect(screen.getByText('sem hora de atualização')).toBeTruthy()
    expect(container.querySelector('time')).toBeNull()
  })

  it('dado mais velho que o limite recebido ganha a marca "desatualizado"', () => {
    render(<SeloOrigem fonte="Sistema A" atualizadoEm="2026-12-23T14:00:00Z" limiteEmMinutos={60} agora={agora} />)
    expect(screen.getByText('desatualizado')).toBeTruthy()
  })

  it('a referência abre o item no sistema dono em aba nova; endereço estranho é ignorado', () => {
    render(<SeloOrigem fonte="Sistema A" referenciaAbrir="https://sistema-a.exemplo.invalid/item/1" />)
    const ligacao = screen.getByRole('link', { name: /Abrir no Sistema A/ })
    expect(ligacao.getAttribute('target')).toBe('_blank')
    expect(ligacao.getAttribute('rel')).toBe('noopener noreferrer')
    cleanup()
    render(<SeloOrigem fonte="Sistema A" referenciaAbrir="javascript:alert(1)" />)
    expect(screen.queryByRole('link')).toBeNull()
  })
})

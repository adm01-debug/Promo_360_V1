import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PAINEIS, type PainelDoCatalogo } from '../paineis/fichas'
import { GRUPOS_DE_NAVEGACAO, gruposVisiveis } from './gruposDeNavegacao'
import { TrilhoLateral } from './TrilhoLateral'

afterEach(cleanup)

const todos = () => true

function montar(props: Partial<Parameters<typeof TrilhoLateral>[0]> = {}, rota = '/painel/visao-geral') {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <TrilhoLateral podeVer={todos} ehMaster={false} {...props} />
    </MemoryRouter>,
  )
}

const itens = () => within(screen.getByRole('navigation', { name: 'Painéis' })).getAllByRole('link')

describe('TrilhoLateral', () => {
  it('os 13 painéis aparecem nos cinco grupos, na ordem de PAINEIS', () => {
    montar()
    expect(itens().map((a) => a.getAttribute('href'))).toEqual(PAINEIS.map((p) => `/painel/${p.slug}`))
    const grupos = within(screen.getByRole('navigation', { name: 'Painéis' })).getAllByRole('group')
    expect(grupos.map((g) => g.getAttribute('aria-label'))).toEqual([
      'Visão geral',
      'Vendas e dinheiro',
      'Operação',
      'Pessoas e monitoramento',
      'Sistemas',
    ])
    expect(grupos.map((g) => within(g).getAllByRole('link').length)).toEqual([1, 3, 4, 4, 1])
    // todo painel está em exatamente um grupo
    expect(GRUPOS_DE_NAVEGACAO.flatMap((g) => g.paineis).sort()).toEqual(PAINEIS.map((p) => p.slug).sort())
  })

  it('usuário sem Rentabilidade não vê o item nem recebe o endereço na marcação', () => {
    const { container } = montar({ podeVer: (p: PainelDoCatalogo) => p.slug !== 'rentabilidade' })
    expect(itens()).toHaveLength(12)
    expect(screen.queryByRole('link', { name: /Rentabilidade/ })).toBeNull()
    expect(container.innerHTML).not.toContain('rentabilidade')
    expect(container.innerHTML).not.toContain('Rentabilidade')
  })

  it('grupo sem painel liberado some', () => {
    montar({ podeVer: (p: PainelDoCatalogo) => p.slug === 'gravacao' })
    expect(itens().map((a) => a.textContent)).toEqual(['Gravaçãosem dado'])
    expect(screen.getAllByRole('group').map((g) => g.getAttribute('aria-label'))).toEqual(['Operação'])
    expect(gruposVisiveis(() => false)).toEqual([])
  })

  it('o item da página atual leva aria-current="page"', () => {
    montar({}, '/painel/gravacao')
    const atual = itens().filter((a) => a.getAttribute('aria-current') === 'page')
    expect(atual.map((a) => a.getAttribute('href'))).toEqual(['/painel/gravacao'])
  })

  it('seta para baixo move o foco ao próximo item; para cima volta; Home e End vão às pontas', () => {
    montar()
    const lista = itens()
    lista[0]!.focus()
    fireEvent.keyDown(lista[0]!, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(lista[1])
    fireEvent.keyDown(lista[1]!, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(lista[0])
    fireEvent.keyDown(lista[0]!, { key: 'End' })
    expect(document.activeElement).toBe(lista[12])
    fireEvent.keyDown(lista[12]!, { key: 'Home' })
    expect(document.activeElement).toBe(lista[0])
  })

  it('cada item tem ponto de semáforo; sem dado, cinza', () => {
    const { container } = montar({ semaforos: { gravacao: 'amarelo' } })
    expect(container.querySelectorAll('[data-semaforo]')).toHaveLength(13)
    expect(container.querySelectorAll('[data-semaforo="cinza"]')).toHaveLength(12)
    expect(container.querySelector('a[href="/painel/gravacao"] [data-semaforo]')?.getAttribute('data-semaforo')).toBe('amarelo')
    expect(container.innerHTML).not.toContain('bg-ok-texto')
  })

  it('Administração só aparece para o master; o catálogo só quando pedido', () => {
    montar()
    expect(screen.queryByRole('link', { name: 'Administração' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Componentes' })).toBeNull()
    cleanup()
    montar({ ehMaster: true, mostrarCatalogo: true, email: 'pessoa@exemplo.com' })
    expect(screen.getByRole('link', { name: 'Administração' }).getAttribute('href')).toBe('/administracao')
    expect(screen.getByRole('link', { name: 'Componentes' }).getAttribute('href')).toBe('/dev/componentes')
    expect(screen.getByText('pessoa@exemplo.com')).toBeTruthy()
  })

  it('carregando permissões mostra esqueleto; erro mostra aviso e nenhum item', () => {
    montar({ estado: 'carregando' })
    expect(screen.getAllByRole('status').length).toBeGreaterThan(0)
    expect(screen.queryAllByRole('link')).toHaveLength(0)
    cleanup()
    montar({ estado: 'erro', ehMaster: false })
    expect(screen.getByRole('alert').textContent).toContain('não foi possível ler as suas permissões')
    expect(within(screen.getByRole('navigation', { name: 'Painéis' })).queryAllByRole('link')).toHaveLength(0)
  })

  it('recolhido vira trilho só de ícones, mantendo o nome para leitor de tela e na dica', () => {
    const { container } = montar({ recolhido: true })
    expect(container.querySelector('[data-trilho="recolhido"]')).not.toBeNull()
    const gravacao = screen.getByRole('link', { name: /Gravação/ })
    expect(gravacao.getAttribute('title')).toBe('Gravação')
    expect(within(gravacao).getByText('Gravação').className).toBe('sr-only')
  })
})

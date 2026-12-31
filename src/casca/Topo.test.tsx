import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router-dom'
import { comRecorte, recorteDe } from '../dados/useRecorte'
import { PAINEIS } from '../paineis/fichas'
import { saudacao } from './saudacao'
import { Topo } from './Topo'

afterEach(() => {
  cleanup()
  delete document.documentElement.dataset.tema
  delete document.documentElement.dataset.vidro
  localStorage.clear()
})

function Endereco() {
  const local = useLocation()
  return <output data-testid="endereco">{local.pathname + local.search}</output>
}

function montar(entrada: string, props: Partial<Parameters<typeof Topo>[0]> = {}) {
  const pagina = (
    <>
      <Topo trilhoRecolhido={false} aoAlternarTrilho={() => {}} paineis={PAINEIS} {...props} />
      <Endereco />
    </>
  )
  const roteador = createMemoryRouter([{ path: '/painel/:slug', element: pagina }], { initialEntries: [entrada] })
  return render(<RouterProvider router={roteador} />)
}

const endereco = () => screen.getByTestId('endereco').textContent

describe('Topo', () => {
  it('trocar o período muda o endereço e sobrevive a recarregar', () => {
    montar('/painel/gravacao')
    const periodo = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Período' })
    expect(periodo.selectedOptions[0]?.text).toBe('Este mês')
    fireEvent.change(periodo, { target: { value: 'este-trimestre' } })
    const depois = endereco()!
    expect(depois).toBe('/painel/gravacao?periodo=este-trimestre')

    // "recarregar": desmonta tudo e abre de novo no mesmo endereço
    cleanup()
    montar(depois)
    expect(screen.getByRole<HTMLSelectElement>('combobox', { name: 'Período' }).selectedOptions[0]?.text).toBe('Este trimestre')
  })

  it('sem lista de empresas, só "Todas as empresas" e a nota', () => {
    montar('/painel/gravacao')
    const empresa = screen.getByRole<HTMLSelectElement>('combobox', { name: /Empresa/ })
    expect([...empresa.options].map((o) => o.text)).toEqual(['Todas as empresas'])
    expect(screen.getByText('empresas emissoras: aguardando implantação')).toBeTruthy()
  })

  it('com a lista recebida oferece as empresas e some com a nota', () => {
    montar('/painel/gravacao?empresa=e2', { empresas: [{ id: 'e1', nome: 'Empresa A' }, { id: 'e2', nome: 'Empresa B' }] })
    const empresa = screen.getByRole<HTMLSelectElement>('combobox', { name: /Empresa/ })
    expect([...empresa.options].map((o) => o.text)).toEqual(['Todas as empresas', 'Empresa A', 'Empresa B'])
    expect(empresa.value).toBe('e2')
    expect(screen.queryByText('empresas emissoras: aguardando implantação')).toBeNull()
    fireEvent.change(empresa, { target: { value: 'todas' } })
    expect(endereco()).toBe('/painel/gravacao')
  })

  it('MigalhasNivel com pessoa mostra três níveis e clicar em "empresa" limpa os outros dois', () => {
    montar('/painel/pessoas?setor=Setor%20A&pessoa=Pessoa%20A&periodo=este-ano')
    const niveis = within(screen.getByRole('navigation', { name: 'Nível' })).getAllByRole('listitem')
    expect(niveis.filter((li) => li.hasAttribute('data-nivel')).map((li) => li.getAttribute('data-nivel'))).toEqual([
      'empresa',
      'departamento',
      'pessoa',
    ])
    expect(screen.getByText('Pessoa A').getAttribute('aria-current')).toBe('true')

    fireEvent.click(screen.getByRole('button', { name: /Todas as empresas/ }))
    expect(endereco()).toBe('/painel/pessoas?periodo=este-ano')
    expect(within(screen.getByRole('navigation', { name: 'Nível' })).getAllByRole('listitem')).toHaveLength(1)
  })

  it('clicar no departamento sobe um nível e mantém o departamento', () => {
    montar('/painel/pessoas?setor=Setor%20A&pessoa=Pessoa%20A')
    fireEvent.click(screen.getByRole('button', { name: /Setor A/ }))
    expect(endereco()).toBe('/painel/pessoas?setor=Setor+A&nivel=departamento')
  })

  it('botão de tema mantém `aria-pressed` e grava a escolha', () => {
    montar('/painel/gravacao')
    const tema = screen.getByRole('button', { name: 'Tema escuro' })
    expect(tema.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(tema)
    expect(tema.getAttribute('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.tema).toBe('escuro')
    expect(localStorage.getItem('promo360.tema')).toBe('escuro')
    fireEvent.click(tema)
    expect(tema.getAttribute('aria-pressed')).toBe('false')
    expect(localStorage.getItem('promo360.tema')).toBe('claro')
  })

  it('chave de desempenho liga e desliga o desenho completo', () => {
    montar('/painel/gravacao')
    const chave = screen.getByRole('button', { name: /Modo desempenho/ })
    fireEvent.click(chave)
    expect(chave.getAttribute('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.vidro).toBe('desligado')
    expect(localStorage.getItem('promo360.vidro')).toBe('desligado')
  })

  // O "Sair" foi para o pé da barra lateral (como na referência): quem o testa é o TrilhoLateral.
  it('traz estado da atualização e recolher; o Sair não fica no topo; a saudação fica no cabeçalho do painel; nenhum botão de saída de dado', () => {
    const aoAlternarTrilho = vi.fn()
    const { container } = montar('/painel/gravacao', { aoAlternarTrilho, agora: new Date('2026-12-23T17:00:00Z') })
    expect(screen.queryByText('Boa tarde')).toBeNull()
    expect(container.querySelector('[data-ultima-atualizacao]')?.textContent).toBe('dados: aguardando implantação')
    expect(screen.queryByRole('button', { name: 'Sair' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Recolher a barra lateral' }))
    expect(aoAlternarTrilho).toHaveBeenCalledTimes(1)
    expect(container.textContent).not.toMatch(/exportar|baixar|imprimir|copiar/i)
  })

  it('com a hora da coleta mostra há quanto tempo atualizou', () => {
    const { container } = montar('/painel/gravacao', {
      atualizadoEm: '2026-12-23T16:57:00Z',
      agora: new Date('2026-12-23T17:00:00Z'),
    })
    expect(container.querySelector('[data-ultima-atualizacao]')?.textContent).toBe('atualizado há 3 min')
  })

  it('o sino abre o estado dos alertas (aguardando implantação) e Esc fecha', () => {
    montar('/painel/gravacao')
    const sino = screen.getByRole('button', { name: 'Alertas' })
    expect(sino.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(sino)
    expect(sino.getAttribute('aria-expanded')).toBe('true')
    expect(within(screen.getByRole('region', { name: 'Alertas' })).getByText('aguardando implantação')).toBeTruthy()
    fireEvent.keyDown(sino, { key: 'Escape' })
    expect(screen.queryByRole('region', { name: 'Alertas' })).toBeNull()
  })

  it('mostra o rótulo visível nos seletores do topo e na busca, ligado ao campo', () => {
    montar('/painel/gravacao')
    for (const nome of ['Empresa', 'Período', 'Ir para o painel']) {
      const rotulo = screen.getByText(nome)
      expect(rotulo.className).not.toContain('sr-only')
      expect(rotulo.className).toContain('text-legenda')
      const campo = screen.getByLabelText(nome)
      expect(rotulo.getAttribute('for')).toBe(campo.id)
    }
  })
  it('a busca leva ao painel pelo nome, sem acento', () => {
    montar('/painel/gravacao')
    const busca = screen.getByRole('combobox', { name: 'Ir para o painel' })
    fireEvent.change(busca, { target: { value: 'logis' } })
    expect(endereco()).toBe('/painel/gravacao')
    fireEvent.submit(busca.closest('form')!)
    expect(endereco()).toBe('/painel/logistica')
  })
})

describe('recorte no endereço', () => {
  it('valor ausente ou estranho cai no padrão; pessoa vale mesmo sem departamento', () => {
    expect(recorteDe(new URLSearchParams(''))).toEqual({
      empresa: 'todas',
      periodo: 'este-mes',
      nivel: 'empresa',
      setor: null,
      pessoa: null,
      filtros: {},
    })
    expect(recorteDe(new URLSearchParams('periodo=sempre&pessoa=x')).periodo).toBe('este-mes')
    expect(recorteDe(new URLSearchParams('pessoa=x')).nivel).toBe('pessoa')
    expect(recorteDe(new URLSearchParams('setor=a&pessoa=x')).nivel).toBe('pessoa')
  })

  it('escrever o recorte preserva os outros parâmetros (como o da gaveta)', () => {
    const escrito = comRecorte(new URLSearchParams('detalhe=P07.F1.I01'), {
      ...recorteDe(new URLSearchParams('')),
      periodo: 'este-ano',
    })
    expect(escrito.toString()).toBe('detalhe=P07.F1.I01&periodo=este-ano')
  })
})

describe('saudação', () => {
  it('segue a hora de São Paulo', () => {
    expect(saudacao(new Date('2026-12-23T11:00:00Z'))).toBe('Bom dia')
    expect(saudacao(new Date('2026-12-23T17:00:00Z'))).toBe('Boa tarde')
    expect(saudacao(new Date('2026-12-23T23:00:00Z'))).toBe('Boa noite')
    expect(saudacao(new Date('2026-12-24T02:30:00Z'))).toBe('Boa noite')
  })
})

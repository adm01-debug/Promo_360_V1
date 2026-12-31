// O sino de alertas: contagem para quem vê a Visão geral, lista dentro do quadro e estados sem número.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { Leitura, SituacaoDaLeitura } from '../dados/leituraDoMotor'
import type { ItemPrecisaDeAtencao, ListaDeAtencao } from '../dados/useAtencao'
import * as exemplo from '../exemplo/dadosDeExemplo'
import { ContextoDeExemplo } from '../exemplo/contexto'
import { BotaoDeAlertas } from './BotaoDeAlertas'

const mockAtencao = vi.hoisted(() => vi.fn())
vi.mock('../dados/useAtencao', async (original) => ({
  ...(await original<typeof import('../dados/useAtencao')>()),
  useAtencao: mockAtencao,
}))
vi.mock('../dados/useEnderecos', () => ({ useEnderecos: () => [] }))
// Ambiente com banco: sem banco o quadro mostra sempre o aviso de implantação, qualquer que seja a leitura.
vi.mock('../dados/leituraDoMotor', async (original) => ({
  ...(await original<typeof import('../dados/leituraDoMotor')>()),
  temBanco: true,
}))

const MOTOR = { avaliadoEm: '2026-12-31T08:00:00Z', recalculadoEm: '2026-12-31T08:00:00Z', fontesLigadas: 1, regrasLiberadas: 1, regrasEmSilencio: 0 }

function item(id: number): ItemPrecisaDeAtencao {
  return {
    id,
    posicao: id,
    titulo: `Fonte X falhou ${id}`,
    painel: 8,
    quantidade: 2,
    desde: '2026-12-31T09:00:00Z',
    gravidade: 'critico',
    vistoEm: null,
    referenciaAbrir: '/painel/logistica',
    fonte: 'x',
  }
}

function leitura(dados: ListaDeAtencao, situacao: SituacaoDaLeitura, lidoEm: Date | null = null): Leitura<ListaDeAtencao> & { recarregar: () => void } {
  return { dados, situacao, lidoEm, recarregar: () => {} }
}

function montar(props: { podeVerAlertas?: boolean } = {}, deExemplo = false) {
  return render(
    <MemoryRouter initialEntries={['/painel/visao-geral']}>
      <ContextoDeExemplo.Provider value={deExemplo ? { permitido: true, ligado: true, exemplo } : { permitido: false, ligado: false, exemplo: null }}>
        <BotaoDeAlertas {...props} />
      </ContextoDeExemplo.Provider>
    </MemoryRouter>,
  )
}

const sino = () => screen.getByRole('button', { name: 'Alertas' })
const selo = () => sino().querySelector('[data-contagem]')
const abrir = () => fireEvent.click(sino())

beforeEach(() => {
  mockAtencao.mockReturnValue(leitura({ itens: [], mais: 0, motor: null }, 'carregando'))
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  localStorage.clear()
})

describe('BotaoDeAlertas', () => {
  it('mostra a contagem e a lista de atenção para quem vê a Visão geral, sem botão de administração', () => {
    mockAtencao.mockReturnValue(leitura({ itens: [item(1)], mais: 0, motor: MOTOR }, 'pronto', new Date()))
    montar({ podeVerAlertas: true })

    expect(mockAtencao).toHaveBeenCalledWith(true)
    expect(selo()?.textContent).toBe('1')

    abrir()
    const quadro = screen.getByRole('region', { name: 'Alertas' })
    expect(within(quadro).getByText('Precisa da sua atenção')).toBeTruthy()
    expect(within(quadro).getByText('Fonte X falhou 1')).toBeTruthy()
    expect(within(quadro).getByText(/2 ocorrências da mesma causa/)).toBeTruthy()
    expect(within(quadro).queryByRole('button', { name: /Ver alertas/ })).toBeNull()
  })

  it('acima de 99 vira "99+" e a lista mostra "mais N em Alertas"', () => {
    const itens = Array.from({ length: 150 }, (_, i) => item(i + 1))
    mockAtencao.mockReturnValue(leitura({ itens, mais: 0, motor: MOTOR }, 'pronto', new Date()))
    montar({ podeVerAlertas: true })

    expect(selo()?.textContent).toBe('99+')
    abrir()
    const quadro = screen.getByRole('region', { name: 'Alertas' })
    expect(within(quadro).getByText(/em Alertas/).textContent).toBe('mais 143 em Alertas')
  })

  it('sem itens e com o motor sem fontes ligadas não mostra número e cai em aguardando implantação', () => {
    mockAtencao.mockReturnValue(leitura({ itens: [], mais: 0, motor: null }, 'aguardando_implantacao', new Date()))
    montar({ podeVerAlertas: true })

    expect(selo()).toBeNull()
    abrir()
    expect(screen.getByRole('region', { name: 'Alertas' }).querySelector('[data-vazio]')?.getAttribute('data-vazio')).toBe('aguardando-implantacao')
  })

  it.each([
    ['carregando', 'carregando'],
    ['erro', 'erro'],
    ['sem_permissao', 'sem-permissao'],
  ] as const)('sem número no estado %s, o quadro mostra o vazio equivalente', (situacao, esperado) => {
    mockAtencao.mockReturnValue(leitura({ itens: [], mais: 0, motor: null }, situacao))
    montar({ podeVerAlertas: true })

    expect(selo()).toBeNull()
    abrir()
    const quadro = screen.getByRole('region', { name: 'Alertas' })
    expect([...quadro.querySelectorAll('[data-vazio]')].some((el) => el.getAttribute('data-vazio') === esperado)).toBe(true)
  })

  it('se a releitura falha mas havia lista boa na tela, a contagem continua', () => {
    mockAtencao.mockReturnValue(leitura({ itens: [item(1)], mais: 0, motor: MOTOR }, 'erro', new Date()))
    montar({ podeVerAlertas: true })

    expect(mockAtencao).toHaveBeenCalledWith(true)
    expect(selo()?.textContent).toBe('1')
  })

  it('sem permissão para a Visão geral, não lê a atenção e mantém o aviso de implantação', () => {
    montar()

    expect(mockAtencao).toHaveBeenCalledWith(false)
    expect(selo()).toBeNull()
    abrir()
    const quadro = screen.getByRole('region', { name: 'Alertas' })
    expect(quadro.querySelector('[data-vazio="aguardando-implantacao"]')).toBeTruthy()
    expect(quadro.textContent).toContain('nenhum alerta está ativo: os alertas começam quando a fonte de cada um for ligada')
  })

  it('no modo de exemplo mostra os itens de exemplo sem contagem e sem ler o banco', () => {
    montar({ podeVerAlertas: true }, true)

    expect(mockAtencao).toHaveBeenCalledWith(false)
    expect(selo()).toBeNull()
    abrir()
    const quadro = screen.getByRole('region', { name: 'Alertas' })
    expect(within(quadro).getAllByText(/^Item de exemplo/).length).toBeGreaterThan(0)
  })
})

import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { FiltroDoPainel } from '../dados/useFiltros'
import { recorteDe } from '../dados/useRecorte'
import { BotaoDeFiltros, FiltrosAplicados } from './FiltrosDoPainel'

afterEach(cleanup)

const FILTROS: FiltroDoPainel[] = [
  { filtro: 'empresa', nome: 'Empresa emissora', dono: 'Finance', opcoes: 2 },
  { filtro: 'pessoa', nome: 'Pessoa', dono: 'Departamento Pessoal', opcoes: 1 },
  { filtro: 'maquina', nome: 'Máquina', dono: 'Fast Gravações', opcoes: 0 },
]
const OPCOES = { pessoa: [{ chave: 'p1', rotulo: 'Pessoa Um', departamento: 's1' }] }

function montar(busca = '', troca: Partial<Parameters<typeof BotaoDeFiltros>[0]> = {}) {
  const props = {
    painel: 7,
    filtros: FILTROS,
    situacao: 'pronto' as const,
    opcoes: OPCOES,
    falhaNasOpcoes: false,
    recorte: recorteDe(new URLSearchParams(busca)),
    aberto: true,
    aoAbrir: vi.fn(),
    aoFiltrar: vi.fn(),
    aoLimpar: vi.fn(),
    aoRecarregar: vi.fn(),
    aplicados: 0,
    ...troca,
  }
  render(<BotaoDeFiltros {...props} />)
  return props
}

describe('filtros do painel', () => {
  it('sem opção o campo fica desligado e diz quem precisa enviar; a empresa fica no topo', () => {
    montar()
    const maquina = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Máquina' })
    expect(maquina.disabled).toBe(true)
    expect(screen.getByText('aguardando o Fast Gravações enviar')).toBeTruthy()
    expect(screen.queryByRole('combobox', { name: 'Empresa emissora' })).toBeNull()
  })

  it('escolher a pessoa leva o departamento dela', () => {
    const { aoFiltrar } = montar()
    fireEvent.change(screen.getByRole('combobox', { name: 'Pessoa' }), { target: { value: 'p1' } })
    expect(aoFiltrar).toHaveBeenCalledWith('pessoa', 'p1', 's1')
  })

  it('Esc fecha e devolve o foco ao botão', () => {
    const { aoAbrir } = montar()
    fireEvent.keyDown(screen.getByRole('combobox', { name: 'Pessoa' }), { key: 'Escape' })
    expect(aoAbrir).toHaveBeenCalledWith(false)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Filtros/ }))
  })

  it('erro na leitura oferece tentar de novo', () => {
    const { aoRecarregar } = montar('', { situacao: 'erro' })
    fireEvent.click(screen.getByRole('button', { name: 'tentar de novo' }))
    expect(aoRecarregar).toHaveBeenCalled()
  })

  it('cada filtro aplicado sai sozinho ou todos de uma vez', () => {
    const aoTirar = vi.fn()
    const aoLimpar = vi.fn()
    render(<FiltrosAplicados recorte={recorteDe(new URLSearchParams('pessoa=p1&cliente=c9'))} filtros={FILTROS} opcoes={OPCOES} aoTirar={aoTirar} aoLimpar={aoLimpar} />)
    fireEvent.click(screen.getByRole('button', { name: /Pessoa: Pessoa Um/ }))
    expect(aoTirar).toHaveBeenCalledWith('pessoa')
    expect(screen.getByRole('button', { name: /Cliente: c9/ })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(aoLimpar).toHaveBeenCalled()
  })
})

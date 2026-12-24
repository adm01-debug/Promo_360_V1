// Revisão dos filtros: banco ainda sem as migrations, validade informada pelo banco, escolha que não
// pode sobreviver à troca de filtro e falha das listas.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { BotaoDeFiltros } from '../casca/FiltrosDoPainel'
import { lerEntrada } from '../dados/useEntrada'
import { lerIndicadores, type NumeroDoPainel } from '../dados/useIndicadores'
import { recorteDe } from '../dados/useRecorte'
import { SeletorEmpresa } from '../design/SeletorEmpresa'
import { numeroNaTela } from './dadosReais'
import { PessoasDoPainel } from './PessoasDoPainel'

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }))
vi.mock('../dados/cliente', () => ({ supabase: { rpc } }))

afterEach(cleanup)
beforeEach(() => rpc.mockReset())

const recorte = (busca = '') => recorteDe(new URLSearchParams(busca))
const AUSENTE = { data: null, error: { code: 'PGRST202' } }

describe('banco ainda sem os filtros', () => {
  /** `api.entrada` só com o painel, como está hoje. */
  const bancoAnterior = () =>
    rpc.mockImplementation((nome: string, args: Record<string, unknown>) => {
      if (nome === 'dimensoes' || (nome === 'entrada' && 'p_recorte' in args)) return Promise.resolve(AUSENTE)
      return Promise.resolve({ data: [], error: null })
    })

  it('sem filtro neste mês, lê o consolidado pela assinatura antiga', async () => {
    bancoAnterior()
    await expect(lerEntrada(7, recorte(), 'este_mes')).resolves.toEqual([])
    expect(rpc).toHaveBeenLastCalledWith('entrada', { p_painel: 7 })
  })

  it('com filtro ou outro período, não usa o total no lugar', async () => {
    bancoAnterior()
    await lerEntrada(7, recorte('cliente=c1'), 'este_mes')
    await lerEntrada(7, recorte('empresa=e1'), 'este_mes')
    await lerEntrada(7, recorte(), 'mes_anterior')
    expect(rpc).not.toHaveBeenCalledWith('entrada', { p_painel: 7 })
  })

  it('filtro que o banco antigo ignora não chega a ler os indicadores', async () => {
    bancoAnterior()
    await expect(lerIndicadores(7, recorte('maquina=m1'), 'este_mes')).resolves.toEqual([])
    expect(rpc).not.toHaveBeenCalledWith('indicadores', expect.anything())
  })

  it('período que o banco antigo recusa fica sem número, não vira erro', async () => {
    rpc.mockResolvedValue({ data: null, error: { code: '22023' } })
    await expect(lerIndicadores(7, recorte(), 'este_ano')).resolves.toEqual([])
    await expect(lerIndicadores(7, recorte(), 'este_mes')).rejects.toThrow('22023')
  })
})

describe('validade do número', () => {
  const numero: NumeroDoPainel = {
    codigo: 'P07.E.01', nome: 'Peças', familia: null, naEntrada: true, unidade: 'un', sentido: 'maior_melhor', valor: 1, nAmostra: null,
    periodoTipo: 'mes', comparacao: null, meta: null, estado: 'com_dado', fonte: 'fast', geradoEm: '2027-01-15T10:00:00Z', referenciaAbrir: null,
  }

  it('quando o banco informa a validade, os 15 minutos não se sobrepõem a ela', () => {
    expect(numeroNaTela(numero).origem?.limiteEmMinutos).toBe(15)
    expect(numeroNaTela({ ...numero, validoAte: '2027-01-15T11:00:00Z' }).origem?.limiteEmMinutos).toBeUndefined()
    expect(numeroNaTela({ ...numero, validoAte: null }).origem?.limiteEmMinutos).toBeUndefined()
  })
})

describe('escolha e listas', () => {
  it('trocar o departamento descarta as pessoas marcadas', async () => {
    rpc.mockImplementation((nome: string) => {
      if (nome === 'comparar_pessoas') return Promise.resolve({ data: null, error: { code: '22023' } })
      const data = ['a', 'b'].map((chave) => ({ chave, rotulo: `Pessoa ${chave}`, departamento: 's1' }))
      return Promise.resolve({ data, error: null })
    })
    const { rerender } = render(<PessoasDoPainel painel={7} recorte={recorte()} ativo />)
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Pessoa a' }))
    rerender(<PessoasDoPainel painel={7} recorte={recorte('setor=s1')} ativo />)
    expect((await screen.findByRole<HTMLInputElement>('checkbox', { name: 'Pessoa a' })).checked).toBe(false)
  })

  it('lista de filtro que falhou diz que falhou', () => {
    render(
      <BotaoDeFiltros painel={7} filtros={[{ filtro: 'cliente', nome: 'Cliente', dono: 'Singu', opcoes: 3 }]} situacao="pronto" opcoes={{}}
        falhaNasOpcoes recorte={recorte()} aberto aoAbrir={vi.fn()} aoFiltrar={vi.fn()} aoLimpar={vi.fn()} aoRecarregar={vi.fn()} aplicados={0} />,
    )
    expect(screen.getByText('não foi possível ler as opções')).toBeTruthy()
  })

  it('empresas que não puderam ser lidas não são "aguardando"', () => {
    render(<SeletorEmpresa valor="todas" todas="todas" aoMudar={vi.fn()} falha="não foi possível ler as empresas" />)
    expect(screen.getByText('não foi possível ler as empresas')).toBeTruthy()
  })
})

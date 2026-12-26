import { describe, expect, it, vi } from 'vitest'
import type { LinhaDaAbertura } from '../dados/useAbertura'
import { lerJornada } from '../dados/useJornada'
import { trilhaDaJornada } from './jornada'

const linha = (rotulo: string, valor: number, chave = rotulo): LinhaDaAbertura => ({
  chave, rotulo, valor, unidade: 'pedidos', fonte: 'champions', geradoEm: '2027-01-15T13:00:00Z', referenciaAbrir: null, total: 1,
})
const NOMES = ['orçamento', 'gravação', 'entrega']

describe('jornada do pedido', () => {
  it('segue a ordem da ficha, casa sem acento e nenhuma etapa vira zero', () => {
    const { etapas, fora } = trilhaDaJornada(NOMES, [linha('Gravacao', 8), linha('Entrada', 4, 'orcamento')])
    expect(etapas.map((e) => [e.nome, e.quantidade, e.proporcao])).toEqual([
      ['orçamento', 4, 0.5],
      ['gravação', 8, 1],
      ['entrega', null, null],
    ])
    expect(fora).toEqual([])
    expect(etapas.some((e) => e.gargalo)).toBe(false)
  })

  it('etapa com outro nome não some', () => {
    expect(trilhaDaJornada(NOMES, [linha('Conferência', 3)]).fora.map((l) => l.rotulo)).toEqual(['Conferência'])
  })

  it('só pede a lista quando o banco tem o corte, e nunca com uma pessoa escolhida', async () => {
    const lista = vi.fn().mockResolvedValue([linha('gravação', 2)])
    const com = { cortes: vi.fn().mockResolvedValue([{ dimensao: 'etapa', nome: 'Etapa do pedido' }]), lista }
    expect(await lerJornada({ empresa: 'todas' }, 'este_mes', com)).toHaveLength(1)
    expect(await lerJornada({ empresa: 'todas', pessoa: 'x' }, 'este_mes', com)).toEqual([])
    expect(await lerJornada({ empresa: 'todas' }, 'este_mes', { cortes: vi.fn().mockResolvedValue(null), lista })).toEqual([])
    expect(await lerJornada({ empresa: 'todas' }, 'este_mes', { cortes: vi.fn().mockResolvedValue([]), lista })).toEqual([])
    expect(lista).toHaveBeenCalledTimes(1)
  })
})

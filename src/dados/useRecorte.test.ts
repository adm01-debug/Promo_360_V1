// A lógica dos filtros: endereço, troca de painel, limpar e o espelho do banco.
import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import {
  buscaDoRecorte,
  comFiltro,
  comRecorte,
  definirPeriodoPadrao,
  PAINEIS_DO_FILTRO,
  PERIODO_DO_MOTOR,
  PERIODOS,
  recorteDe,
  recorteNoPainel,
  semFiltros,
  temFiltro,
} from './useRecorte'

const de = (busca: string) => recorteDe(new URLSearchParams(busca))

describe('filtros no endereço', () => {
  it('os painéis de cada filtro são os do banco (medida.dimensao_painel)', () => {
    const sql = readFileSync('supabase/migrations/20261227000200_medida_dimensoes.sql', 'utf8')
    const bloco = sql.slice(sql.indexOf('insert into medida.dimensao_painel'), sql.indexOf('x (d, p);'))
    const doBanco = Object.fromEntries(
      [...bloco.matchAll(/\('(\w+)', array\[([\d,]+)\]\)/g)].map((m) => [m[1] === 'departamento' ? 'setor' : m[1], m[2]!.split(',').map(Number)]),
    )
    // A etapa do pedido entrou depois, na própria migration.
    const etapa = readFileSync('supabase/migrations/20270106000000_dimensao_etapa.sql', 'utf8')
    doBanco.etapa = [Number(/values \('etapa', (\d+)\)/.exec(etapa)?.[1])]
    expect(doBanco).toEqual(PAINEIS_DO_FILTRO)
  })

  it('todo período da tela tem a palavra do motor', () => {
    expect(PERIODOS.map((p) => PERIODO_DO_MOTOR[p.id])).toEqual(['hoje', 'esta_semana', 'este_mes', 'mes_anterior', 'este_trimestre', 'este_ano'])
  })

  it('ida e volta: tudo o que se escolhe sobrevive a recarregar', () => {
    const busca = 'empresa=e1&periodo=hoje&setor=s1&pessoa=p1&nivel=pessoa&cliente=c1&maquina=m1'
    expect(comRecorte(new URLSearchParams(), de(busca)).toString()).toBe('empresa=e1&periodo=hoje&setor=s1&pessoa=p1&nivel=pessoa&cliente=c1&maquina=m1')
    expect(de('camera=&naoexiste=1').filtros).toEqual({})
  })

  it('trocar de painel leva só o que vale no destino; período e empresa ficam', () => {
    const atual = new URLSearchParams('empresa=e1&periodo=este-ano&setor=s1&cliente=c1&maquina=m1&detalhe=P07.E.01')
    expect(buscaDoRecorte(atual, 7)).toBe('?empresa=e1&periodo=este-ano&setor=s1&nivel=departamento&cliente=c1&maquina=m1')
    expect(buscaDoRecorte(atual, 2)).toBe('?empresa=e1&periodo=este-ano&setor=s1&nivel=departamento&cliente=c1')
    expect(buscaDoRecorte(atual, 13)).toBe('?empresa=e1&periodo=este-ano&setor=s1&nivel=departamento')
    expect(buscaDoRecorte(new URLSearchParams(''), 13)).toBe('')
  })

  it('no painel em que o filtro não vale, ele não é aplicado', () => {
    const aplicado = recorteNoPainel(de('empresa=e1&cliente=c1&camera=z'), 12)
    expect(aplicado.empresa).toBe('todas')
    expect(aplicado.filtros).toEqual({ camera: 'z' })
    expect(temFiltro(recorteNoPainel(de('empresa=e1&cliente=c1'), 13))).toBe(false)
  })

  it('escolher, trocar de departamento e limpar', () => {
    const base = de('setor=s1&pessoa=p1&cargo=k&cliente=c1&periodo=hoje')
    const outroSetor = comFiltro(base, 'setor', 's2')
    expect(outroSetor).toMatchObject({ setor: 's2', pessoa: null, filtros: { cliente: 'c1' } })
    expect(comFiltro(base, 'cliente', null).filtros).toEqual({ cargo: 'k' })
    expect(comRecorte(new URLSearchParams(), semFiltros(base)).toString()).toBe('periodo=hoje')
  })
})

describe('período padrão escolhido na administração', () => {
  afterEach(() => definirPeriodoPadrao(null))

  it('vale quando o endereço não traz período; palavra desconhecida volta ao padrão', () => {
    definirPeriodoPadrao('esta_semana')
    expect(recorteDe(new URLSearchParams()).periodo).toBe('esta-semana')
    expect(recorteDe(new URLSearchParams('periodo=hoje')).periodo).toBe('hoje')
    // "Este mês" deixou de ser o padrão: passa a ir no endereço.
    expect(comRecorte(new URLSearchParams(), { ...recorteDe(new URLSearchParams()), periodo: 'este-mes' }).get('periodo')).toBe('este-mes')
    definirPeriodoPadrao('sempre')
    expect(recorteDe(new URLSearchParams()).periodo).toBe('este-mes')
  })
})

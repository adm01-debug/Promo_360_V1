import { describe, expect, it } from 'vitest'
import { obterFicha } from '../dados/fonteDasFichas'
import { PAINEIS, gruposDeAlerta, painelPorSlug, separarIndicador, validarFicha } from './fichas'

const fichaMinima = () => ({
  n: 1,
  nome: 'Exemplo',
  pergunta: 'Qual é a pergunta?',
  quem_ve: 'O dono',
  fontes: ['Sistema dono'],
  estado: 'aguardando implantação',
  estado_nota: 'Sem leitura ainda.',
  entrada: [{ nome: 'Número', o_que_e: 'Definição' }],
  familias: [{ pergunta: 'Pergunta?', indicadores: ['Nome — definição'] }],
  alertas: [{ nome: 'Alerta', regra: 'Regra', quando: 'na hora' }],
})

describe('fichas dos painéis', () => {
  it('tem os 13 painéis na ordem da navegação, com endereços únicos', () => {
    expect(PAINEIS.map((p) => p.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
    expect(new Set(PAINEIS.map((p) => p.slug)).size).toBe(13)
    expect(PAINEIS[0]?.nome).toBe('Visão geral')
    expect(PAINEIS[12]?.nome).toBe('Sistemas')
  })

  it.each(PAINEIS)('a ficha $n ($nome) carrega, é válida e bate com o catálogo', async (painel) => {
    const obtida = await obterFicha(painel.n, 'local')
    if (obtida.estado !== 'pronta') throw new Error(`a ficha ${painel.n} não veio pronta`)
    const { ficha } = obtida
    expect(ficha.n).toBe(painel.n)
    expect(ficha.nome).toBe(painel.nome)
    expect(ficha.entrada.length).toBeGreaterThan(0)
    expect(ficha.familias.length).toBeGreaterThan(0)
    expect(gruposDeAlerta(ficha).length).toBeGreaterThan(0)
    for (const familia of ficha.familias) {
      for (const indicador of familia.indicadores) {
        const { nome, definicao } = separarIndicador(indicador)
        expect(nome).not.toBe('')
        expect(definicao).not.toBe('')
      }
    }
  })

  it('acha o painel pelo endereço e recusa endereço desconhecido', () => {
    expect(painelPorSlug('rentabilidade')?.n).toBe(3)
    expect(painelPorSlug('nao-existe')).toBeUndefined()
    expect(painelPorSlug(undefined)).toBeUndefined()
  })
})

describe('validarFicha', () => {
  it('aceita a ficha com os campos obrigatórios', () => {
    expect(validarFicha(fichaMinima()).nome).toBe('Exemplo')
  })

  it.each(['nome', 'pergunta', 'quem_ve', 'estado', 'estado_nota', 'fontes', 'entrada', 'familias', 'alertas'])(
    'recusa a ficha sem o campo %s',
    (campo) => {
      const ficha: Record<string, unknown> = fichaMinima()
      delete ficha[campo]
      expect(() => validarFicha(ficha)).toThrow(`"${campo}"`)
    },
  )

  it('recusa número de entrada sem definição, alerta sem "quando" e o que não é objeto', () => {
    expect(() => validarFicha({ ...fichaMinima(), entrada: [{ nome: 'Só o nome' }] })).toThrow('"entrada", item 1')
    expect(() => validarFicha({ ...fichaMinima(), alertas: [{ nome: 'A', regra: 'R' }] })).toThrow('"alertas", item 1')
    expect(() => validarFicha({ ...fichaMinima(), n: '1' })).toThrow('"n"')
    expect(() => validarFicha(null)).toThrow('objeto')
    expect(() => validarFicha([])).toThrow('objeto')
  })

  it('valida os alertas agrupados quando existem', () => {
    const agrupada = { ...fichaMinima(), alertas: [], grupos_de_alerta: [{ grupo: 'Rede', alertas: [{ nome: 'A' }] }] }
    expect(() => validarFicha(agrupada)).toThrow('"grupos_de_alerta", item 1')
  })
})

describe('separarIndicador e gruposDeAlerta', () => {
  it('separa nome e definição no primeiro travessão', () => {
    expect(separarIndicador('Faturado até hoje — notas emitidas — sem canceladas')).toEqual({
      nome: 'Faturado até hoje',
      definicao: 'notas emitidas — sem canceladas',
    })
    expect(separarIndicador('Sem definição')).toEqual({ nome: 'Sem definição', definicao: '' })
  })

  it('junta alertas soltos e agrupados e descarta grupo vazio', () => {
    const alerta = { nome: 'A', regra: 'R', quando: 'na hora' }
    const ficha = validarFicha({
      ...fichaMinima(),
      alertas: [alerta],
      grupos_de_alerta: [
        { grupo: 'Rede', alertas: [alerta] },
        { grupo: 'Vazio', alertas: [] },
      ],
    })
    expect(gruposDeAlerta(ficha).map((g) => g.grupo)).toEqual(['', 'Rede'])
  })
})

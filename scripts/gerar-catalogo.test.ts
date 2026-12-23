// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Ficha } from '../src/paineis/fichas'
import { RAIZ, arquivosDoCatalogo, gerarCatalogo, lerFichas, lerTrava } from './gerar-catalogo'

const fichas = lerFichas()
const catalogo = gerarCatalogo(fichas, lerTrava())

const porFicha = (itens: { painel: number }[]) => {
  const contagem: Record<string, number> = {}
  for (const item of itens) {
    const ficha = `ficha ${String(item.painel).padStart(2, '0')}`
    contagem[ficha] = (contagem[ficha] ?? 0) + 1
  }
  return contagem
}

const fichaDeTeste = (indicadores: string[], alertas: string[] = ['Alerta A']): Ficha => ({
  n: 7,
  nome: 'Teste',
  pergunta: 'Pergunta?',
  quem_ve: 'O dono',
  fontes: ['Sistema dono'],
  estado: 'aguardando implantação',
  estado_nota: 'Sem leitura.',
  entrada: [{ nome: 'Número', o_que_e: 'Definição' }],
  familias: [{ pergunta: 'Família?', indicadores: indicadores.map((nome) => `${nome} — definição`) }],
  alertas: alertas.map((nome) => ({ nome, regra: 'Regra', quando: 'na hora' })),
})

const codigoDe = (c: ReturnType<typeof gerarCatalogo>, nome: string) =>
  c.codigos.find((codigo) => codigo.nome === nome)?.codigo

describe('catálogo gerado das 13 fichas', () => {
  it('fixa os três totais', () => {
    expect(catalogo.fichas).toBe(13)
    expect(catalogo.indicadores).toHaveLength(642)
    expect(catalogo.alertas).toHaveLength(274)
    expect(catalogo.entrada).toHaveLength(77)
  })

  it('fixa a soma por ficha: a diferença acusa a ficha e a quantidade', () => {
    expect(porFicha(catalogo.indicadores)).toEqual({
      'ficha 01': 58,
      'ficha 02': 41,
      'ficha 03': 40,
      'ficha 04': 51,
      'ficha 05': 16,
      'ficha 06': 38,
      'ficha 07': 41,
      'ficha 08': 40,
      'ficha 09': 38,
      'ficha 10': 88,
      'ficha 11': 50,
      'ficha 12': 97,
      'ficha 13': 44,
    })
    expect(porFicha(catalogo.alertas)).toEqual({
      'ficha 01': 5,
      'ficha 02': 20,
      'ficha 03': 13,
      'ficha 04': 26,
      'ficha 05': 4,
      'ficha 06': 12,
      'ficha 07': 11,
      'ficha 08': 14,
      'ficha 09': 11,
      'ficha 10': 33,
      'ficha 11': 29,
      'ficha 12': 80,
      'ficha 13': 16,
    })
  })

  it('não repete código e segue os três formatos', () => {
    const codigos = catalogo.codigos.map((c) => c.codigo)
    expect(new Set(codigos).size).toBe(codigos.length)
    for (const { codigo } of catalogo.indicadores) expect(codigo).toMatch(/^P\d{2}\.F\d+\.I\d{2,}$/)
    for (const { codigo } of catalogo.entrada) expect(codigo).toMatch(/^P\d{2}\.E\.\d{2,}$/)
    for (const { codigo } of catalogo.alertas) expect(codigo).toMatch(/^A-P\d{2}-G\d+-\d{2,}$/)
    expect(catalogo.alertas.filter((a) => a.painel <= 10 || a.painel === 13).every((a) => a.grupo === 'G0')).toBe(true)
    expect(catalogo.alertas.filter((a) => a.painel === 11 || a.painel === 12).every((a) => a.grupo !== 'G0')).toBe(true)
  })

  it('os arquivos do repositório são exatamente o que as fichas geram', () => {
    for (const [caminho, conteudo] of Object.entries(arquivosDoCatalogo(catalogo))) {
      const noDisco = join(RAIZ, caminho)
      expect(existsSync(noDisco), `${caminho} existe`).toBe(true)
      expect(readFileSync(noDisco, 'utf8') === conteudo, `${caminho} confere com as fichas`).toBe(true)
    }
  })
})

describe('trava de códigos', () => {
  const primeira = gerarCatalogo([fichaDeTeste(['Alfa', 'Beta', 'Gama'])])

  it('numera na ordem da ficha quando não há trava', () => {
    expect(primeira.indicadores.map((i) => [i.codigo, i.nome])).toEqual([
      ['P07.F1.I01', 'Alfa'],
      ['P07.F1.I02', 'Beta'],
      ['P07.F1.I03', 'Gama'],
    ])
    expect(primeira.entrada[0]?.codigo).toBe('P07.E.01')
    expect(primeira.alertas[0]?.codigo).toBe('A-P07-G0-01')
  })

  it('trocar a ordem de dois indicadores não muda os códigos já travados', () => {
    const trocada = gerarCatalogo([fichaDeTeste(['Beta', 'Alfa', 'Gama'])], primeira.codigos)
    expect(codigoDe(trocada, 'Alfa')).toBe('P07.F1.I01')
    expect(codigoDe(trocada, 'Beta')).toBe('P07.F1.I02')
    expect(trocada.codigos).toEqual(primeira.codigos)
  })

  it('item retirado fica aposentado e o código não é reaproveitado', () => {
    const semBeta = gerarCatalogo([fichaDeTeste(['Alfa', 'Delta', 'Gama'])], primeira.codigos)
    expect(semBeta.codigos.find((c) => c.nome === 'Beta')).toMatchObject({ codigo: 'P07.F1.I02', estado: 'aposentado' })
    expect(codigoDe(semBeta, 'Delta')).toBe('P07.F1.I04')
    expect(semBeta.indicadores.map((i) => i.codigo)).toEqual(['P07.F1.I01', 'P07.F1.I03', 'P07.F1.I04'])

    const betaDeVolta = gerarCatalogo([fichaDeTeste(['Alfa', 'Beta', 'Delta', 'Gama'])], semBeta.codigos)
    expect(betaDeVolta.codigos.find((c) => c.nome === 'Beta')).toMatchObject({ codigo: 'P07.F1.I02', estado: 'ativo' })
  })

  it('gerar de novo com a própria trava não muda nada', () => {
    const outraVez = gerarCatalogo(fichas, catalogo.codigos)
    expect(arquivosDoCatalogo(outraVez)).toEqual(arquivosDoCatalogo(catalogo))
  })

  it('nome repetido no painel fica com o código da própria família', () => {
    const repetidos = catalogo.indicadores.filter((i) => i.painel === 1 && i.nome === 'Em acompanhamento')
    expect(repetidos.map((i) => i.familia)).toEqual(['F1', 'F7'])
    expect(repetidos.every((i) => i.codigo.startsWith(`P01.${i.familia}.I`))).toBe(true)
  })
})

// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { problemasDoEsquema, type Esquema } from './contrato'

const RAIZ = process.cwd()
const PASTA = join(RAIZ, 'supabase/tests/contrato/casos')
const esquema = JSON.parse(readFileSync(join(RAIZ, 'supabase/contratos/indicadores-360.v1.schema.json'), 'utf8')) as Esquema

type Esperado = { resultado: string; aceitos: number; rejeitados: number; motivos: string[]; fila?: number }
type Caso = { nome: string; descricao: string; cargas: unknown[]; esperado: Esperado[] }

// Motivos que o esquema JSON enxerga. Os outros (código, unidade, relógio, chave, ordem) dependem
// do banco: o esquema tem de dar a carga como válida e é o SQL que recusa.
const MOTIVOS_DE_FORMA = ['esquema_invalido', 'dado_proibido']

/** Troca os marcadores de tempo dos casos por valores de agora, no formato do contrato. */
function comMarcadoresTrocados(texto: string): string {
  const agora = new Date()
  return texto
    .replace(/@agora([+-]\d+(s|min|h|d))?/g, agora.toISOString().replace(/\.\d+Z$/, 'Z'))
    .replace(/@hoje([+-]\d+(s|min|h|d))?/g, agora.toISOString().slice(0, 10))
}

const arquivos = readdirSync(PASTA).filter((a) => a.endsWith('.json')).sort()
const casos = arquivos.map((a) => JSON.parse(comMarcadoresTrocados(readFileSync(join(PASTA, a), 'utf8'))) as Caso)

describe('casos de contrato indicadores-360 × esquema JSON', () => {
  it('há 13 casos ou mais, todos com o resultado esperado de cada carga', () => {
    expect(casos.length).toBeGreaterThanOrEqual(13)
    for (const [i, caso] of casos.entries()) {
      expect(`${caso.nome}.json`).toBe(arquivos[i])
      expect(caso.descricao.length).toBeGreaterThan(20)
      expect(caso.cargas.length).toBeGreaterThan(0)
      expect(caso.esperado).toHaveLength(caso.cargas.length)
    }
  })

  it.each(casos.map((caso) => [caso.nome, caso] as const))('%s: o esquema e o resultado esperado do SQL concordam', (_nome, caso) => {
    caso.cargas.forEach((carga, i) => {
      const esperado = caso.esperado[i]
      if (!esperado) throw new Error(`carga ${i + 1} sem resultado esperado`)
      const recusadoPelaForma = esperado.motivos.some((motivo) => MOTIVOS_DE_FORMA.includes(motivo))
      const problemas = problemasDoEsquema(esquema, carga)
      expect(problemas.length > 0, `carga ${i + 1}: ${problemas.join('; ') || 'esquema aceitou'}`).toBe(recusadoPelaForma)
      expect(['ok', 'contrato_invalido']).toContain(esperado.resultado)
      if (esperado.resultado === 'contrato_invalido') expect(esperado.aceitos).toBe(0)
    })
  })

  it('nenhum caso traz dado com cara de real: só a fonte simulador e códigos do painel 7', () => {
    for (const caso of casos) {
      const texto = JSON.stringify(caso.cargas)
      expect(texto).not.toMatch(/@[a-z0-9.-]+\.(com|br)/i)
      for (const carga of caso.cargas as { fonte?: string }[]) expect(carga.fonte).toBe('simulador')
    }
  })
})

describe('problemasDoEsquema', () => {
  it('aponta o caminho do campo com problema', () => {
    const carga = { contrato_versao: '1', fonte: 'simulador', gerado_em: '2026-12-01T10:00:00', sinal_de_vida: '2026-12-01T10:00:00-03:00', itens: [{ codigo: 'x' }] }
    const problemas = problemasDoEsquema(esquema, carga)
    expect(problemas).toContain('$.gerado_em: formato inválido')
    expect(problemas).toContain('$.itens[0].codigo: formato inválido')
    expect(problemas).toContain('$.itens[0].recorte: campo obrigatório ausente')
  })

  it('número inteiro vale como number; texto não vale como número; nulo só onde o esquema deixa', () => {
    expect(problemasDoEsquema({ type: 'number' }, 3)).toEqual([])
    expect(problemasDoEsquema({ type: ['number', 'null'] }, null)).toEqual([])
    expect(problemasDoEsquema({ type: 'number' }, '3')).toHaveLength(1)
    expect(problemasDoEsquema({ type: 'integer', minimum: 0 }, -1)).toEqual(['$: abaixo do mínimo'])
    expect(problemasDoEsquema({ $ref: '#/$defs/nao_existe' }, 1)).toHaveLength(1)
  })
})

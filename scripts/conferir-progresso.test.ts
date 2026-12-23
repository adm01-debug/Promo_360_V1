// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { conferirQuadro, lerQuadro } from './conferir-progresso'

const linha = (n: number, estado = 'a fazer', pr = '—') =>
  `| ${String(n).padStart(3, '0')} | Título ${n} | F0 | A | ${estado} | ${pr} | — |`

const quadro = (linhas: string[]) =>
  ['| Etapa | Título | Fase | Onda | Estado | PR | Evidência |', '|---|---|---|---|---|---|---|', ...linhas].join('\n')

describe('conferir-progresso', () => {
  it('aceita o quadro completo com os estados da lista', () => {
    const texto = quadro([linha(1, 'feita', '#9'), linha(2, 'aguardando o dono'), linha(3, 'aguardando sistema dono')])
    expect(conferirQuadro(texto, 3)).toEqual([])
  })

  it('acusa número faltando e número repetido', () => {
    expect(conferirQuadro(quadro([linha(1), linha(3)]), 3)).toEqual(['etapa 002: falta a linha no quadro'])
    expect(conferirQuadro(quadro([linha(1), linha(1), linha(2)]), 2)).toEqual(['etapa 001: aparece 2 vezes'])
  })

  it('acusa estado inválido e etapa feita sem link da PR', () => {
    expect(conferirQuadro(quadro([linha(1, 'pronto')]), 1)[0]).toContain('estado "pronto" fora da lista')
    expect(conferirQuadro(quadro([linha(1, 'feita')]), 1)).toEqual(['etapa 001: está "feita" sem o link da PR'])
    expect(conferirQuadro(quadro([linha(1, 'feita', 'https://github.com/x/y/pull/12')]), 1)).toEqual([])
  })

  it('acusa número fora da faixa e lê título com barra vertical escapada', () => {
    expect(conferirQuadro(quadro([linha(1), linha(7)]), 1)).toEqual(['etapa 007: número fora de 001 a 001'])
    const [lida] = lerQuadro('| 001 | Criar `a \\| b` | F0 | A | em curso | #4 | saída colada |')
    expect(lida).toMatchObject({ numero: '001', titulo: 'Criar `a \\| b`', estado: 'em curso', pr: '#4' })
  })

  it('o quadro do repositório tem as 250 etapas e nenhum problema', () => {
    const texto = readFileSync(new URL('../docs/plano/PROGRESSO.md', import.meta.url), 'utf8')
    expect(lerQuadro(texto)).toHaveLength(250)
    expect(conferirQuadro(texto)).toEqual([])
  })
})

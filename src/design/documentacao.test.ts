// @vitest-environment node
/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ler = (caminho: string) => readFileSync(fileURLToPath(new URL(caminho, import.meta.url)), 'utf8')
const css = ler('./tokens.css').replace(/\/\*[\s\S]*?\*\//g, '')
const doc = ler('../../docs/design/TOKENS.md')

function bloco(serve: (seletor: string) => boolean): Map<string, string> {
  const achado = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find((m) => serve((m[1] ?? '').trim()))
  return new Map([...(achado?.[2] ?? '').matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1] ?? '', (m[2] ?? '').replace(/\s+/g, ' ').trim()]))
}

describe('docs/design/TOKENS.md diz os valores de tokens.css', () => {
  it('cores, nos dois temas', () => {
    const claro = bloco((s) => s.includes("[data-tema='claro']"))
    const escuro = bloco((s) => s.includes("[data-tema='escuro']"))
    const linhas = [...doc.matchAll(/^\| `(--[a-z0-9-]+)` \| `(\d+ \d+ \d+)` \| `(\d+ \d+ \d+)` \|/gm)]
    expect(linhas.length).toBeGreaterThan(25)
    for (const [, token = '', c, e] of linhas) expect([token, claro.get(token), escuro.get(token)]).toEqual([token, c, e])
  })

  it('forma, texto e movimento', () => {
    const fixos = bloco((s) => s === ':root')
    const tabela = doc.slice(doc.indexOf('| Token | Valor | Uso |'), doc.indexOf('Nomes que vivem em'))
    const linhas = [...tabela.matchAll(/^\| `(--[a-z0-9-]+)` \| `([^`]+)` \|/gm)]
    expect(linhas.length).toBeGreaterThan(15)
    for (const [, token = '', valor] of linhas) expect([token, fixos.get(token)]).toEqual([token, valor])
  })
})

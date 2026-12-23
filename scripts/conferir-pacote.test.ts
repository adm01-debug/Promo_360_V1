// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { AVISO_DE_EXEMPLO } from '../src/exemplo/modo'
import { MARCAS_DE_DESENVOLVIMENTO, trechosNoPacote } from './conferir-pacote'

const pastas: string[] = []

function pacoteCom(conteudo: string): string {
  const pasta = mkdtempSync(join(tmpdir(), 'pacote-'))
  pastas.push(pasta)
  writeFileSync(join(pasta, 'index.js'), conteudo)
  return pasta
}

afterEach(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

describe('conferir-pacote: páginas de desenvolvimento', () => {
  it('a faixa do modo de exemplo faz parte do pacote e não é acusada', () => {
    expect(trechosNoPacote(pacoteCom(`const a="${AVISO_DE_EXEMPLO}"`), MARCAS_DE_DESENVOLVIMENTO)).toEqual([])
  })

  it('o aviso do catálogo e o da prévia da casca continuam acusados, com ou sem acento no pacote', () => {
    const catalogo = pacoteCom('const a="demonstração de componentes — não são números da empresa"')
    expect(trechosNoPacote(catalogo, MARCAS_DE_DESENVOLVIMENTO)).toHaveLength(1)
    const escapado = pacoteCom('const a="demonstra\\xE7\\xE3o de componentes \\u2014 n\\xE3o s\\xE3o"')
    expect(trechosNoPacote(escapado, MARCAS_DE_DESENVOLVIMENTO)).toHaveLength(1)
    const previa = pacoteCom('const a="prévia da casca em desenvolvimento — sem login"')
    expect(trechosNoPacote(previa, MARCAS_DE_DESENVOLVIMENTO)).toHaveLength(1)
  })
})

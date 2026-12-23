// @vitest-environment node
/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('./tokens.css', import.meta.url)), 'utf8')

/** Nomes dos tokens declarados no bloco cujo seletor contém `seletor`. */
function tokensDoBloco(seletor: string): string[] {
  const semComentario = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const blocos = [...semComentario.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  const bloco = blocos.find(([, cabecalho]) => (cabecalho ?? '').includes(seletor))
  if (!bloco) throw new Error(`bloco "${seletor}" não encontrado em tokens.css`)
  return [...(bloco[2] ?? '').matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1] ?? '').sort()
}

describe('tokens de design', () => {
  const claro = tokensDoBloco("[data-tema='claro']")
  const escuro = tokensDoBloco("[data-tema='escuro']")

  it('todo token do tema claro existe no escuro, e o contrário', () => {
    expect(claro.length).toBeGreaterThan(20)
    expect(escuro).toEqual(claro)
  })

  it('traz os tokens que as etapas do plano citam', () => {
    for (const nome of [
      '--fundo',
      '--superficie',
      '--relevo',
      '--borda',
      '--texto',
      '--suave',
      '--destaque',
      '--sobre-destaque',
      '--ok-fundo',
      '--ok-texto',
      '--critico-fundo',
      '--critico-texto',
      '--vidro-preenchimento',
      '--vidro-borda',
      '--vidro-sombra',
      '--vidro-desfoque',
      '--sombra-1',
      '--sombra-2',
      '--sombra-3',
    ]) {
      expect(claro, nome).toContain(nome)
    }
    const fixos = css.slice(0, css.indexOf("[data-tema='claro']"))
    for (const nome of ['--raio-cartao', '--raio-controle', '--raio-pilula', '--espaco-1']) {
      expect(fixos, nome).toContain(`${nome}:`)
    }
  })

  it('o destaque é o verde-limão da Q92 nos dois temas e o "ok" do semáforo é outro verde', () => {
    const valor = (tema: string, token: string) =>
      new RegExp(`\\[data-tema='${tema}'\\][^}]*?${token}:\\s*([^;]+);`).exec(css.replace(/\/\*[\s\S]*?\*\//g, ''))?.[1]
    expect(valor('claro', '--destaque')).toBe('154 230 0')
    expect(valor('escuro', '--destaque')).toBe('154 230 0')
    expect(valor('claro', '--ok-texto')).not.toBe(valor('claro', '--destaque-texto'))
    expect(valor('escuro', '--ok-texto')).not.toBe(valor('escuro', '--destaque-texto'))
  })

  it('não usa nome do kit de referência', () => {
    expect(css).not.toMatch(new RegExp(['-', '-', 'mo', '-'].join('')))
  })
})

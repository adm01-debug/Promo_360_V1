// @vitest-environment node
// Região que rola na horizontal tem de ser alcançável pelo teclado.
//
// Por que é conferência de fonte e não de tela: o jsdom não calcula layout, então o axe nunca
// enxerga que o contêiner rola (a regra `scrollable-region-focusable` não dispara) e os testes de
// acessibilidade passam com a coluna cortada inacessível a quem não usa mouse.
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const RAIZ = new URL('..', import.meta.url).pathname

/**
 * Contêiner que já tem elemento focável dentro dispensa `tabIndex` próprio: o Tab entra por ele e a
 * rolagem acompanha. Mais uma parada de tabulação só atrapalharia quem navega pelo teclado.
 */
const COM_FOCAVEL_DENTRO = new Set(['src/design/TabelaIndicadores.tsx'])

/** Abre cada tag JSX que leva `overflow-x-auto`, inclusive as que ocupam mais de uma linha. */
function tagsQueRolam(fonte: string): string[] {
  return [...fonte.matchAll(/<[A-Za-z][^<>]*overflow-x-auto[^<>]*>/gs)].map((achado) => achado[0])
}

describe('rolagem horizontal alcançável pelo teclado', () => {
  it('todo contêiner com overflow-x-auto é focável ou tem focável dentro', () => {
    const semTeclado: string[] = []
    let conferidos = 0
    for (const arquivo of globSync('src/**/*.tsx', { cwd: RAIZ })) {
      if (arquivo.endsWith('.test.tsx')) continue
      for (const tag of tagsQueRolam(readFileSync(join(RAIZ, arquivo), 'utf8'))) {
        conferidos += 1
        if (COM_FOCAVEL_DENTRO.has(arquivo)) continue
        if (!tag.includes('tabIndex={0}')) semTeclado.push(`${arquivo}: ${tag.slice(0, 90)}`)
      }
    }
    expect(semTeclado).toEqual([])
    // Se o número cair, algum contêiner sumiu (ou o casamento quebrou) — vale olhar antes de baixar.
    expect(conferidos).toBeGreaterThanOrEqual(9)
  })

  it('a exceção da lista continua tendo botão dentro', () => {
    for (const arquivo of COM_FOCAVEL_DENTRO) {
      const fonte = readFileSync(join(RAIZ, arquivo), 'utf8')
      expect(tagsQueRolam(fonte).length).toBeGreaterThan(0)
      expect(fonte).toMatch(/<button/)
    }
  })
})

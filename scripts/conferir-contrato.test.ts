// @vitest-environment node
// Etapa 063: todo código citado em docs/contratos/indicadores-360/ existe no catálogo gerado,
// e os exemplos não trazem número de negócio (usam `<valor>`).
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const RAIZ = fileURLToPath(new URL('..', import.meta.url))
const PASTA = join(RAIZ, 'docs/contratos/indicadores-360')
const CODIGO = /\bP\d{2}\.(?:F\d+\.I\d{2}|E\.\d{2})\b/g

const catalogo = new Set(
  (JSON.parse(readFileSync(join(RAIZ, 'docs/paineis/catalogo/codigos.json'), 'utf8')) as { codigo: string }[]).map(
    (c) => c.codigo,
  ),
)

describe('contrato indicadores-360', () => {
  const arquivos = readdirSync(PASTA).filter((nome) => nome.endsWith('.md'))

  it('só cita códigos que existem no catálogo', () => {
    const desconhecidos: string[] = []
    let citados = 0
    for (const arquivo of arquivos) {
      for (const codigo of readFileSync(join(PASTA, arquivo), 'utf8').match(CODIGO) ?? []) {
        citados++
        if (!catalogo.has(codigo)) desconhecidos.push(`${arquivo}: ${codigo}`)
      }
    }
    expect(citados).toBeGreaterThan(0)
    expect(desconhecidos).toEqual([])
  })

  it('o LEIAME tem as cinco seções e nenhum valor de negócio nos exemplos', () => {
    const texto = readFileSync(join(PASTA, 'LEIAME.md'), 'utf8')
    for (const secao of ['## 1. Formato', '## 2. Versões', '## 3. Exemplos', '## 4. Proibido enviar', '## 5. Como o dono testa']) {
      expect(texto).toContain(secao)
    }
    expect(texto).not.toMatch(/"(valor|n_amostra)":\s*-?\d/)
  })
})

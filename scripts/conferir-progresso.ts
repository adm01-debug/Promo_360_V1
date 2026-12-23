// Confere docs/plano/PROGRESSO.md: uma linha por etapa (001 a 250), estado da lista e
// etapa "feita" sempre com o link da PR. Uso: npx tsx scripts/conferir-progresso.ts
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const TOTAL_DE_ETAPAS = 250

export const ESTADOS = ['a fazer', 'em curso', 'aguardando o dono', 'aguardando sistema dono', 'feita'] as const

export interface LinhaDoQuadro {
  numero: string
  titulo: string
  fase: string
  onda: string
  estado: string
  pr: string
  evidencia: string
}

const numeroDaEtapa = (n: number) => String(n).padStart(3, '0')

/** Lê as linhas `| NNN | título | fase | onda | estado | PR | evidência |` do quadro. */
export function lerQuadro(texto: string): LinhaDoQuadro[] {
  const linhas: LinhaDoQuadro[] = []
  for (const linha of texto.split('\n')) {
    if (!/^\|\s*\d{3}\s*\|/.test(linha)) continue
    const colunas = linha
      .split(/(?<!\\)\|/)
      .slice(1, -1)
      .map((c) => c.trim())
    const [numero = '', titulo = '', fase = '', onda = '', estado = '', pr = '', evidencia = ''] = colunas
    linhas.push({ numero, titulo, fase, onda, estado, pr, evidencia })
  }
  return linhas
}

const temLinkDePr = (pr: string) => /#\d+|\/pull\/\d+/.test(pr)

/** Devolve a lista de problemas do quadro; lista vazia = quadro em ordem. */
export function conferirQuadro(texto: string, total: number = TOTAL_DE_ETAPAS): string[] {
  const problemas: string[] = []
  const linhas = lerQuadro(texto)
  const vistos = new Map<string, number>()
  for (const linha of linhas) vistos.set(linha.numero, (vistos.get(linha.numero) ?? 0) + 1)

  for (let n = 1; n <= total; n++) {
    const numero = numeroDaEtapa(n)
    const vezes = vistos.get(numero) ?? 0
    if (vezes === 0) problemas.push(`etapa ${numero}: falta a linha no quadro`)
    if (vezes > 1) problemas.push(`etapa ${numero}: aparece ${vezes} vezes`)
  }
  for (const linha of linhas) {
    const n = Number(linha.numero)
    if (n < 1 || n > total) problemas.push(`etapa ${linha.numero}: número fora de 001 a ${numeroDaEtapa(total)}`)
    if (!(ESTADOS as readonly string[]).includes(linha.estado)) {
      problemas.push(`etapa ${linha.numero}: estado "${linha.estado}" fora da lista (${ESTADOS.join(', ')})`)
    }
    if (linha.estado === 'feita' && !temLinkDePr(linha.pr)) {
      problemas.push(`etapa ${linha.numero}: está "feita" sem o link da PR`)
    }
  }
  return problemas
}

function principal(): void {
  const caminho = fileURLToPath(new URL('../docs/plano/PROGRESSO.md', import.meta.url))
  const texto = readFileSync(caminho, 'utf8')
  const problemas = conferirQuadro(texto)
  for (const problema of problemas) console.error(`- ${problema}`)
  console.log(`${lerQuadro(texto).length} etapas, ${problemas.length} problemas`)
  if (problemas.length > 0) process.exit(1)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal()

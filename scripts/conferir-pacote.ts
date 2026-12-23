// Confere o pacote público da tela (dist/):
//   1. o texto das fichas (definições e regras de alerta) não foi parar nele: procura três frases
//      tiradas das fichas e falha se achar alguma (docs/decisoes/0006-fichas-fora-do-pacote.md);
//   2. o catálogo de componentes e a prévia da casca (só desenvolvimento) não foram parar nele:
//      procura os avisos fixos das duas páginas;
//   3. não existe 404.html na raiz: no Cloudflare Pages ele desliga a regra "toda rota abre o
//      index.html" (docs/decisoes/0007-hospedagem.md).
// Uso: npm run build && npx tsx scripts/conferir-pacote.ts
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { separarIndicador } from '../src/paineis/fichas'
import { lerFichas } from './gerar-catalogo'

/** Maior pedaço só com letras sem acento, números e espaço: sobrevive a qualquer forma de escrever o texto no pacote. */
function pedacoSimples(frase: string): string {
  const pedacos = frase.match(/[A-Za-z0-9 ]+/g) ?? []
  return pedacos.reduce((maior, pedaco) => (pedaco.trim().length > maior.length ? pedaco.trim() : maior), '')
}

/** Três frases de fichas diferentes: uma regra de alerta, uma definição de indicador e um número de entrada. */
export function frasesDeControle(): string[] {
  const fichas = lerFichas()
  const comAlerta = fichas.find((f) => f.alertas.length > 0)
  const primeira = fichas[0]
  const ultima = fichas[fichas.length - 1]
  const frases = [
    comAlerta?.alertas[0]?.regra,
    separarIndicador(primeira?.familias[0]?.indicadores[0] ?? '').definicao,
    ultima?.entrada[0]?.o_que_e,
  ]
  const validas = frases.filter((f): f is string => typeof f === 'string' && pedacoSimples(f).length >= 16)
  if (validas.length !== 3) throw new Error('não foi possível tirar três frases de controle das fichas')
  return validas
}

function arquivosDe(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome)
    return statSync(caminho).isDirectory() ? arquivosDe(caminho) : [caminho]
  })
}

/** Devolve onde cada frase apareceu; lista vazia = nenhuma ficha no pacote. */
export function trechosNoPacote(pasta: string, frases: string[] = frasesDeControle()): string[] {
  const achados: string[] = []
  for (const arquivo of arquivosDe(pasta)) {
    const conteudo = readFileSync(arquivo, 'utf8')
    for (const frase of frases) {
      if (conteudo.includes(frase) || conteudo.includes(pedacoSimples(frase))) {
        achados.push(`${arquivo}: "${pedacoSimples(frase)}"`)
      }
    }
  }
  return achados
}

/**
 * Avisos fixos das páginas que só existem em desenvolvimento (catálogo e prévia da casca).
 * Do aviso do catálogo entra só o começo: o fim ("não são números da empresa") é igual ao da faixa do
 * modo de exemplo (src/exemplo/modo.ts), que faz parte do pacote de propósito e não pode ser acusada.
 */
export const MARCAS_DE_DESENVOLVIMENTO = ['demonstração de componentes', 'prévia da casca em desenvolvimento']

function principal(): void {
  const dist = fileURLToPath(new URL('../dist', import.meta.url))
  if (!existsSync(dist)) {
    console.error('erro: a pasta dist/ não existe. Rode `npm run build` antes.')
    process.exit(1)
  }
  const achados = trechosNoPacote(dist)
  for (const achado of achados) console.error(`- ${achado}`)
  console.log(`${achados.length} trechos de ficha em dist/`)
  if (achados.length > 0) {
    console.error('o texto das fichas está no pacote público (docs/decisoes/0006-fichas-fora-do-pacote.md)')
    process.exit(1)
  }
  const deDesenvolvimento = trechosNoPacote(dist, MARCAS_DE_DESENVOLVIMENTO)
  for (const achado of deDesenvolvimento) console.error(`- ${achado}`)
  console.log(`${deDesenvolvimento.length} trechos de página de desenvolvimento em dist/`)
  if (deDesenvolvimento.length > 0) {
    console.error('o catálogo de componentes ou a prévia da casca entraram no pacote público (só existem em desenvolvimento)')
    process.exit(1)
  }
  if (existsSync(join(dist, '404.html'))) {
    console.error('erro: dist/404.html desliga a regra de rota única da hospedagem (docs/decisoes/0007-hospedagem.md)')
    process.exit(1)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal()

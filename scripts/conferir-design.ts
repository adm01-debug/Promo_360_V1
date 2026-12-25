// Confere que as telas só usam a escala do sistema de design (docs/auditoria-design/PADRAO-ALVO.md):
// texto, espaço, raio, camada, entreletras, opacidade, duração, largura de quebra e cor, todos por nome.
// Uso: npm run design:conferir (também roda dentro de `npm run verificar`)
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

interface Regra {
  nome: string
  padrao: RegExp
  dica: string
}

/** Começo de uma classe: depois de espaço, aspas, crase ou dois-pontos (`hover:`), com `!` e `-` opcionais. */
const INICIO = '(?<=^|[\\s"\'`:])[!-]?'
const classe = (corpo: string) => new RegExp(INICIO + corpo, 'g')

const PALETA_DO_TAILWIND =
  'white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}'

export const REGRAS: readonly Regra[] = [
  {
    nome: 'texto',
    padrao: classe('text-(?:(?:xs|sm|base|lg|\\d?xl)(?![\\w-])|\\[[\\d.]+(?:rem|px|em)\\])'),
    dica: 'use vitrine, cabecalho, numero-grande, numero, titulo, subtitulo, corpo ou legenda',
  },
  { nome: 'entrelinha', padrao: classe('leading-\\['), dica: 'a entrelinha vem do papel de texto' },
  {
    nome: 'espaço',
    padrao: classe('(?:[pm][trblxyse]?|gap(?:-[xy])?|space-[xy])-(?:\\d+\\.5(?!\\d)|\\[[\\d.]+(?:px|rem)\\])'),
    dica: 'use passos inteiros (grade de 4 px)',
  },
  { nome: 'raio', padrao: classe('rounded(?:-(?:[trblse]|tl|tr|bl|br))?-(?:sm|md|lg|\\d?xl|\\[)'), dica: 'use cartao, controle, bolha ou pilula' },
  { nome: 'camada', padrao: classe('z-(?:\\d|\\[)'), dica: 'use base, fixo, lateral, topo, popover, gaveta ou aviso' },
  { nome: 'entreletras', padrao: classe('tracking-\\['), dica: 'use rotulo, marca ou codigo' },
  { nome: 'opacidade', padrao: /\/\[0?\.\d+\]/g, dica: 'use os degraus do Tailwind (/5, /15, /30…)' },
  { nome: 'duração', padrao: classe('duration-(?:\\d|\\[)'), dica: 'use duration-padrao' },
  { nome: 'largura de quebra', padrao: /(?<![\w-])(?:min|max)-\[\d+(?:\.\d+)?px\]:/g, dica: 'use sm, md, lg, xl, largo, 2xl ou amplo' },
  {
    nome: 'cor',
    padrao: new RegExp(
      `${INICIO}(?:bg|text|border|ring|outline|fill|stroke|from|via|to|divide|accent)-(?:${PALETA_DO_TAILWIND})(?![\\w-])|#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\\w-])|(?:rgb|hsl)a?\\((?!var\\()`,
      'g',
    ),
    dica: 'use um token de cor',
  },
]

/** Exceções com motivo. O código para o autenticador precisa de fundo branco para o celular ler. */
const EXCECOES: readonly { arquivo: string; trecho: string }[] = [{ arquivo: 'src/auth/Entrar.tsx', trecho: 'bg-white' }]

export interface Achado {
  arquivo: string
  linha: number
  regra: string
  trecho: string
  dica: string
}

export function conferirTexto(arquivo: string, texto: string): Achado[] {
  const achados: Achado[] = []
  // Comentário não vira classe; a contagem de linhas é mantida.
  const semComentario = texto.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/(^|\s)\/\/.*$/gm, '$1')
  semComentario.split('\n').forEach((linha, i) => {
    for (const { nome, padrao, dica } of REGRAS) {
      for (const [trecho] of linha.matchAll(padrao)) {
        if (EXCECOES.some((e) => e.arquivo === arquivo && e.trecho === trecho)) continue
        achados.push({ arquivo, linha: i + 1, regra: nome, trecho, dica })
      }
    }
  })
  return achados
}

function arquivosDasTelas(raiz: string): string[] {
  return readdirSync(join(raiz, 'src'), { recursive: true, encoding: 'utf8' })
    .map((nome) => join(raiz, 'src', nome))
    .filter((nome) => nome.endsWith('.tsx') && !nome.endsWith('.test.tsx'))
}

function principal(): void {
  const raiz = fileURLToPath(new URL('..', import.meta.url))
  const arquivos = arquivosDasTelas(raiz)
  if (arquivos.length === 0) throw new Error('nenhuma tela encontrada em src/')
  const achados = [...arquivos, join(raiz, 'src/index.css')].flatMap((caminho) =>
    conferirTexto(relative(raiz, caminho).replaceAll('\\', '/'), readFileSync(caminho, 'utf8')),
  )
  for (const a of achados) console.error(`${a.arquivo}:${a.linha} [${a.regra}] ${a.trecho} — ${a.dica}`)
  console.log(`${arquivos.length + 1} arquivos conferidos; ${achados.length} fora do sistema de design`)
  if (achados.length > 0) process.exit(1)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) principal()

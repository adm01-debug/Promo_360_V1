// Calcula, a partir de src/design/tokens.css, o contraste de cada par texto × fundo usado na tela,
// nos dois temas. Mínimos (etapa 029): 4,5:1 para texto; 3:1 para ícone, anel de foco e borda de
// controle. Falha se algum par ficar abaixo. Entra no `npm run verificar`.
// Uso: npx tsx scripts/conferir-contraste.ts
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

type Cor = [number, number, number]
export type Tema = 'claro' | 'escuro'

/** Lê os tokens de cor (três canais) de cada tema. */
export function lerTokens(css: string): Record<Tema, Record<string, Cor>> {
  const semComentario = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const temas = { claro: {}, escuro: {} } as Record<Tema, Record<string, Cor>>
  for (const tema of ['claro', 'escuro'] as const) {
    const bloco = new RegExp(`\\[data-tema='${tema}'\\]\\s*\\{([^}]*)\\}`).exec(semComentario)?.[1]
    if (!bloco) throw new Error(`bloco do tema ${tema} não encontrado em tokens.css`)
    for (const [, nome, r, g, b] of bloco.matchAll(/--([a-z0-9-]+):\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*;/g)) {
      temas[tema][nome ?? ''] = [Number(r), Number(g), Number(b)]
    }
  }
  return temas
}

const canal = (v: number) => {
  const s = v / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export const luminancia = ([r, g, b]: Cor) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b)

/** Contraste WCAG 2.x entre duas cores opacas. */
export function contraste(a: Cor, b: Cor): number {
  const [clara, escura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number]
  return (clara + 0.05) / (escura + 0.05)
}

/** Cor `frente` com transparência `alfa` sobre `tras`. */
export const misturar = (frente: Cor, alfa: number, tras: Cor): Cor =>
  frente.map((f, i) => Math.round(f * alfa + (tras[i] ?? 0) * (1 - alfa))) as Cor

/** `token` ou `token@alfa/sobre` (cor translúcida sobre outra). */
function resolver(expressao: string, tokens: Record<string, Cor>): Cor {
  const [parte, sobre] = expressao.split('/')
  const [nome = '', alfa] = (parte ?? '').split('@')
  const cor = tokens[nome]
  if (!cor) throw new Error(`token "${nome}" não existe em tokens.css`)
  if (alfa === undefined) return cor
  return misturar(cor, Number(alfa), resolver(sobre ?? 'superficie', tokens))
}

export interface Par {
  frente: string
  fundo: string
  minimo: number
  uso: string
}

const texto = (frente: string, fundo: string, uso: string): Par => ({ frente, fundo, minimo: 4.5, uso })
const naoTexto = (frente: string, fundo: string, uso: string): Par => ({ frente, fundo, minimo: 3, uso })

/** Os pares que a tela usa. Par novo na tela entra aqui. */
export const PARES: Par[] = [
  texto('texto', 'fundo', 'texto sobre o fundo da página'),
  naoTexto('barra', 'trilha', 'preenchimento da barra de progresso'),
  texto('texto', 'superficie', 'texto e número no cartão'),
  texto('texto', 'relevo', 'texto em bloco dentro do cartão'),
  texto('suave', 'fundo', 'legenda sobre o fundo'),
  texto('suave', 'superficie', 'rótulo, legenda e unidade no cartão'),
  texto('suave', 'relevo', 'legenda em bloco dentro do cartão'),
  texto('destaque-texto', 'superficie', 'ligação e texto na cor de destaque'),
  texto('destaque-texto', 'relevo', 'ligação em bloco dentro do cartão'),
  texto('destaque-texto', 'destaque-suave', 'item ativo da barra lateral e pílula de destaque'),
  texto('sobre-destaque', 'destaque', 'texto do botão principal'),
  texto('cinza-texto', 'cinza-fundo', 'pílula "sem dado"'),
  texto('cinza-texto', 'superficie', 'estado vazio no cartão'),
  texto('cinza-texto', 'relevo', 'estado vazio em bloco dentro do cartão'),
  texto('ok-texto', 'ok-fundo', 'semáforo ok'),
  texto('ok-texto', 'superficie', 'comparação que melhorou'),
  texto('ambar-texto', 'ambar-fundo', 'semáforo atenção'),
  texto('ambar-texto', 'superficie', 'marca "desatualizado" e motivo de atenção'),
  texto('critico-texto', 'critico-fundo', 'semáforo crítico'),
  texto('critico-texto', 'superficie', 'comparação que piorou e motivo crítico'),
  texto('erro-texto', 'erro-fundo', 'aviso de falha'),
  texto('superficie', 'texto', 'marca "360" e barra de fato'),
  texto('texto', 'texto@0.05/superficie', 'mapa de calor, degrau 1'),
  texto('texto', 'texto@0.15/superficie', 'mapa de calor, degrau 2'),
  texto('texto', 'texto@0.30/superficie', 'mapa de calor, degrau 3'),
  texto('superficie', 'texto@0.60/superficie', 'mapa de calor, degrau 4'),
  texto('superficie', 'texto@0.85/superficie', 'mapa de calor, degrau 5'),
  texto('texto', 'cinza-texto@0.28/cinza-fundo', 'célula sem valor do mapa de calor, sobre a listra'),
  texto('texto', 'ambar-fundo@0.40/relevo', 'etapa marcada como gargalo'),
  texto('suave', 'ambar-fundo@0.40/relevo', 'legenda na etapa marcada como gargalo'),
  texto('sutil', 'superficie', 'saudação e pergunta no cartão do cabeçalho'),
  texto('texto-secundario', 'realce', 'seletor em pílula'),
  texto('texto', 'realce', 'opção marcada do seletor em pílula e item sob o ponteiro'),
  texto('suave', 'realce', 'ícone e legenda no seletor em pílula'),
  texto('bolha-texto', 'bolha', 'rótulo flutuante do gráfico'),
  texto('texto', 'campo', 'texto digitado na busca do topo'),
  texto('suave', 'campo', 'texto de exemplo na busca do topo'),
  texto('texto', 'lateral', 'item da barra lateral'),
  texto('suave', 'lateral', 'título de grupo da barra lateral'),
  texto('destaque-texto', 'destaque@0.20/ativo-base', 'item ativo da barra lateral (lavagem na cor de destaque)'),
  texto('destaque-texto', 'lateral', 'destaque no painel de marca da entrada'),
  texto('suave', 'suave@0.15/superficie', 'legenda ao lado de traço fantasma'),
  naoTexto('destaque-texto', 'realce', 'ícone no selo quadrado ao lado do título'),
  naoTexto('foco', 'superficie', 'anel de foco no cartão'),
  naoTexto('foco', 'lateral', 'anel de foco na barra lateral'),
  naoTexto('foco', 'fundo', 'anel de foco sobre o fundo'),
  naoTexto('foco', 'relevo', 'anel de foco em bloco dentro do cartão'),
  naoTexto('borda-controle', 'superficie', 'borda de campo, seletor e botão leve'),
  naoTexto('borda-controle', 'relevo', 'borda de seletor preenchido'),
  naoTexto('borda-controle', 'fundo', 'borda de controle sobre o fundo'),
  naoTexto('suave', 'superficie', 'ícone no cartão'),
  naoTexto('ok-texto', 'superficie', 'ponto do semáforo ok'),
  naoTexto('ambar-texto', 'superficie', 'ponto do semáforo atenção'),
  naoTexto('critico-texto', 'superficie', 'ponto do semáforo crítico'),
  naoTexto('cinza-texto', 'superficie', 'ponto do semáforo sem dado'),
]

/** Pares só informados: a cor de destaque como série de gráfico (decisão do dono, Q92). */
export const SO_INFORMADOS: Omit<Par, 'minimo'>[] = [
  { frente: 'destaque', fundo: 'superficie', uso: 'série do gráfico (todo gráfico traz o valor em texto)' },
  { frente: 'borda', fundo: 'superficie', uso: 'divisória e borda do cartão (decorativa)' },
  { frente: 'destaque', fundo: 'relevo', uso: 'desenho do disco de ícone (enfeite: o nome vem escrito ao lado)' },
  { frente: 'campo', fundo: 'fundo', uso: 'busca do topo sem borda, como na referência (o campo tem ícone e rótulo)' },
]

export interface Medida extends Par {
  tema: Tema
  valor: number
}

export function medir(css: string, pares: Par[] = PARES): Medida[] {
  const tokens = lerTokens(css)
  return (['claro', 'escuro'] as const).flatMap((tema) =>
    pares.map((par) => ({
      ...par,
      tema,
      valor: contraste(resolver(par.frente, tokens[tema]), resolver(par.fundo, tokens[tema])),
    })),
  )
}

function principal(): void {
  const css = readFileSync(fileURLToPath(new URL('../src/design/tokens.css', import.meta.url)), 'utf8')
  const medidas = medir(css)
  const numero = (v: number) => v.toFixed(2).replace('.', ',').padStart(6)
  console.log('| tema   | frente × fundo                                   | contraste | mínimo | uso')
  console.log('|--------|--------------------------------------------------|-----------|--------|----')
  for (const m of medidas) {
    const par = `${m.frente} × ${m.fundo}`.padEnd(48)
    const marca = m.valor < m.minimo ? '  ← ABAIXO' : ''
    console.log(`| ${m.tema.padEnd(6)} | ${par} | ${numero(m.valor)}:1  | ${m.minimo.toFixed(1).replace('.', ',')}:1  | ${m.uso}${marca}`)
  }
  console.log('\nSó informados (sem mínimo):')
  for (const m of medir(css, SO_INFORMADOS.map((p) => ({ ...p, minimo: 0 })))) {
    console.log(`  ${m.tema.padEnd(6)} ${`${m.frente} × ${m.fundo}`.padEnd(28)} ${numero(m.valor)}:1  ${m.uso}`)
  }
  const abaixo = medidas.filter((m) => m.valor < m.minimo)
  console.log(`\n${medidas.length} pares conferidos; ${abaixo.length} abaixo do mínimo`)
  if (abaixo.length > 0) process.exit(1)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal()

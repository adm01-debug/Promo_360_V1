// Etapa 140: a lista única do que alimenta o painel. Cada indicador, número de entrada e alerta das 13 fichas
// aparece uma vez, com o sistema de onde vem e o que falta para chegar.
// Lê: o catálogo, o texto das fichas ("Fonte: …"), NUMEROS-POR-SISTEMA.md (alertas), a seção "Já entrega" de cada
// contrato e docs/plano/estado-das-ligacoes.json (retrato do banco, só leitura). Origem que a ficha não escreve
// fica "a ficha não diz": o script não adivinha.
// Uso: npx tsx scripts/gerar-matriz-fontes.ts · com --conferir, falha se o arquivo estiver defasado.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const RAIZ = fileURLToPath(new URL('..', import.meta.url))
const SAIDA = 'docs/plano/MATRIZ-FONTES.md'

export const ESTADOS = {
  numero: 'chegando',
  pronto: 'ligado, espera o número',
  sistema: 'espera o sistema',
  proprio: 'o Promo 360 calcula; falta ligar',
  sem_dono: 'sem dono definido',
  sem_numero: 'não pede número',
  nao_diz: 'a ficha não diz',
} as const
export type Estado = keyof typeof ESTADOS

export interface Linha {
  codigo: string
  tipo: 'indicador' | 'entrada' | 'alerta'
  painel: number
  nome: string
  origem: string
  /** A ficha escreve o nome um pouco diferente do catálogo. */
  aproximada: boolean
  estado: Estado
}

export interface Retrato {
  lido_em: string
  fontes_ligadas: string[]
  com_numero: string[]
  regras_com_numero: Record<string, string>
}

const limpar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const VAZIAS = new Set('de da do das dos e a o as os por em no na com que para um uma ao'.split(' '))
const palavras = (s: string) => new Set(limpar(s).split(' ').filter((p) => p && !VAZIAS.has(p)))

export function parecidas(a: string, b: string): number {
  const x = palavras(a)
  const y = palavras(b)
  const comuns = [...x].filter((p) => y.has(p)).length
  return comuns === 0 ? 0 : comuns / (x.size + y.size - comuns)
}

interface ItemDaFicha {
  nome: string
  fonte: string | null
}

export function itensDaFicha(texto: string): ItemDaFicha[] {
  return texto.split('\n').flatMap((linha) => {
    const m = /^\s*(?:[-*]|\d+\.)\s+\*\*(.+?)\*\*(.*)$/.exec(linha)
    if (!m) return []
    const fonte = /Fontes?: *(.+?)\.?\s*$/.exec(m[2] ?? '')?.[1] ?? null
    return [{ nome: (m[1] ?? '').replace(/[:.]+$/, ''), fonte }]
  })
}

/** Nome igual; senão o mais parecido, a partir de dois terços das palavras e sem empate. */
export function acharOrigem(nome: string, itens: readonly ItemDaFicha[]): { origem: string; aproximada: boolean } | null {
  const iguais = itens.filter((i) => limpar(i.nome) === limpar(nome))
  if (iguais.length > 0) {
    const fonte = iguais.find((i) => i.fonte)?.fonte
    return fonte ? { origem: fonte, aproximada: false } : null
  }
  const [melhor, segundo] = itens
    .filter((i) => i.fonte)
    .map((i) => ({ i, nota: parecidas(nome, i.nome) }))
    .sort((a, b) => b.nota - a.nota)
  if (!melhor?.i.fonte || melhor.nota < 2 / 3 || (segundo && segundo.nota === melhor.nota && segundo.i.fonte !== melhor.i.fonte)) return null
  return { origem: melhor.i.fonte, aproximada: true }
}

/** Alerta → quem precisa mandar o número, pelos títulos de NUMEROS-POR-SISTEMA.md. */
export function donosDosAlertas(texto: string): Map<string, string> {
  const donos = new Map<string, string>()
  let secao = ''
  for (const linha of texto.split('\n')) {
    const titulo = /^#{2,3} (.+)$/.exec(linha)?.[1]
    if (titulo) secao = titulo.replace(/ — \d+.*$/, '').replace(/^\d+\. /, '')
    if (!/^\| *A-P/.test(linha)) continue
    const colunas = linha.split('|').map((c) => c.trim())
    const quem = secao.startsWith('Esperando número') ? (colunas[2] ?? '') : secao
    for (const codigo of (colunas[1] ?? '').match(/A-P\d\d-G\d+-\d\d/g) ?? []) if (!donos.has(codigo)) donos.set(codigo, quem)
  }
  return donos
}

const MUDANCAS_NO_MOTOR = /^(Comparar um número|Avaliar o número detalhado|Vigiar duas condições|Avaliar regra fora)/

export function estadoDoAlerta(codigo: string, donos: Map<string, string>, retrato: Retrato): { origem: string; estado: Estado } {
  const indicador = retrato.regras_com_numero[codigo]
  if (indicador) return { origem: `número ${indicador}`, estado: retrato.com_numero.includes(indicador) ? 'numero' : 'pronto' }
  const dono = donos.get(codigo)
  if (!dono) return { origem: '', estado: 'nao_diz' }
  if (MUDANCAS_NO_MOTOR.test(dono)) return { origem: `Promo 360: ${dono.charAt(0).toLowerCase()}${dono.slice(1)}`, estado: 'proprio' }
  if (dono.startsWith('Promo 360')) return { origem: dono, estado: 'proprio' }
  if (dono.startsWith('Sem dono')) return { origem: '', estado: 'sem_dono' }
  if (dono.startsWith('Sem número')) return { origem: '', estado: 'sem_numero' }
  return { origem: dono, estado: 'sistema' }
}

const ler = (caminho: string) => readFileSync(join(RAIZ, caminho), 'utf8')
const json = <T>(caminho: string) => JSON.parse(ler(caminho)) as T

/** Códigos da seção "Já entrega" de cada contrato cuja fonte está ligada. */
function entregues(retrato: Retrato): Set<string> {
  const codigos = new Set<string>()
  for (const fonte of retrato.fontes_ligadas) {
    const caminho = `docs/contratos/indicadores-360/${fonte}.md`
    if (!existsSync(join(RAIZ, caminho))) continue
    const secao = /## Já entrega\n([\s\S]*?)(?=\n## |$)/.exec(ler(caminho))?.[1] ?? ''
    for (const c of secao.match(/P\d\d\.(?:F\d+\.I|E\.)\d\d/g) ?? []) codigos.add(c)
  }
  return codigos
}

type DoCatalogo = { codigo: string; painel: number; nome: string }

export function montar(): { linhas: Linha[]; retrato: Retrato } {
  const retrato = json<Retrato>('docs/plano/estado-das-ligacoes.json')
  const prontos = entregues(retrato)
  const fichas = new Map(
    readdirSync(join(RAIZ, 'docs/paineis'))
      .filter((f) => /^\d\d-.*\.md$/.test(f))
      .map((f) => [Number(f.slice(0, 2)), itensDaFicha(ler(`docs/paineis/${f}`))]),
  )
  const donos = donosDosAlertas(ler('docs/paineis/NUMEROS-POR-SISTEMA.md'))
  const numeros = (tipo: 'indicador' | 'entrada', arquivo: string) =>
    json<DoCatalogo[]>(`docs/paineis/catalogo/${arquivo}`).map((i): Linha => {
      const achada = acharOrigem(i.nome, fichas.get(i.painel) ?? [])
      const estado: Estado = retrato.com_numero.includes(i.codigo) ? 'numero' : prontos.has(i.codigo) ? 'pronto'
        : !achada ? 'nao_diz' : /^(Promo 360|painel)\b[^,+]*$/i.test(achada.origem) ? 'proprio' : 'sistema'
      return { codigo: i.codigo, tipo, painel: i.painel, nome: i.nome, origem: achada?.origem ?? '', aproximada: achada?.aproximada ?? false, estado }
    })
  const alertas = json<DoCatalogo[]>('docs/paineis/catalogo/alertas.json').map(
    (a): Linha => ({ codigo: a.codigo, tipo: 'alerta', painel: a.painel, nome: a.nome, aproximada: false, ...estadoDoAlerta(a.codigo, donos, retrato) }),
  )
  return { linhas: [...numeros('indicador', 'indicadores.json'), ...numeros('entrada', 'entrada.json'), ...alertas], retrato }
}

const celula = (s: string) => s.replaceAll('|', '/').trim()

export function escrever(linhas: readonly Linha[], retrato: Retrato): string {
  const estados = Object.keys(ESTADOS) as Estado[]
  const tipos = ['indicador', 'entrada', 'alerta'] as const
  const contar = (f: (l: Linha) => boolean) => linhas.filter(f).length
  const paineis = [...new Set(linhas.map((l) => l.painel))].sort((a, b) => a - b)
  return `${[
    '# Matriz de ligações: cada número, de onde vem e o que falta',
    '',
    `Gerado por \`npx tsx scripts/gerar-matriz-fontes.ts\` (não editar à mão). Retrato do banco: ${retrato.lido_em}. Sistemas ligados: ${retrato.fontes_ligadas.join(', ') || 'nenhum'}.`,
    '',
    '- **chegando:** o número já está no banco. **ligado, espera o número:** o sistema já está ligado e declarou que manda, ou o alerta já vigia um número que ainda não chegou.',
    '- **a ficha não diz:** o texto do painel não escreve a origem deste número; precisa ser definida antes de pedir a alguém.',
    '- `≈` antes da origem: o nome na ficha é parecido, não igual.',
    '',
    '## Resumo',
    '',
    '| Situação | Indicadores | Números de entrada | Alertas | Total |',
    '|---|---|---|---|---|',
    ...estados.map((e) => `| ${ESTADOS[e]} | ${tipos.map((t) => contar((l) => l.estado === e && l.tipo === t)).join(' | ')} | ${contar((l) => l.estado === e)} |`),
    `| **Total** | ${tipos.map((t) => `**${contar((l) => l.tipo === t)}**`).join(' | ')} | **${linhas.length}** |`,
    '',
    ...paineis.flatMap((p) => [
      `## Painel ${String(p).padStart(2, '0')}`,
      '',
      '| Código | Nome | Origem | Situação |',
      '|---|---|---|---|',
      ...linhas.filter((l) => l.painel === p).map((l) => `| ${l.codigo} | ${celula(l.nome)} | ${l.aproximada ? '≈ ' : ''}${celula(l.origem) || '—'} | ${ESTADOS[l.estado]} |`),
      '',
    ]),
  ].join('\n').trimEnd()}\n`
}

function principal(): void {
  const { linhas, retrato } = montar()
  const texto = escrever(linhas, retrato)
  if (process.argv.includes('--conferir')) {
    if (!existsSync(join(RAIZ, SAIDA)) || ler(SAIDA) !== texto) {
      console.error(`${SAIDA} está defasado: rode npx tsx scripts/gerar-matriz-fontes.ts`)
      process.exit(1)
    }
  } else writeFileSync(join(RAIZ, SAIDA), texto)
  console.log(`${linhas.length} linhas na matriz`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal()

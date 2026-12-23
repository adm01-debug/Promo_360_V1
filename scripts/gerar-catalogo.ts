// Gera o catálogo de indicadores, números de entrada e alertas a partir das 13 fichas
// (docs/paineis/fichas/NN.json), com código estável:
//   indicador Pnn.Fx.Iyy · número de entrada Pnn.E.yy · alerta A-Pnn-Gg-yy (G0 = lista "alertas")
// A trava docs/paineis/catalogo/codigos.json guarda o par código × nome: código atribuído nunca
// muda nem é reaproveitado; item que sai da ficha fica "aposentado".
// Uso: npm run catalogo:gerar (escreve os arquivos) · npm run catalogo:conferir (falha se diferirem)
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { separarIndicador, validarFicha, type Ficha } from '../src/paineis/fichas'

export type TipoDeCodigo = 'indicador' | 'entrada' | 'alerta'
export type EstadoDoCodigo = 'ativo' | 'aposentado'

export interface CodigoTravado {
  codigo: string
  tipo: TipoDeCodigo
  painel: number
  nome: string
  estado: EstadoDoCodigo
}

export interface IndicadorDoCatalogo {
  codigo: string
  painel: number
  painel_nome: string
  familia: string
  familia_pergunta: string
  nome: string
  definicao: string
}

export interface EntradaDoCatalogo {
  codigo: string
  painel: number
  painel_nome: string
  nome: string
  o_que_e: string
}

export interface AlertaDoCatalogo {
  codigo: string
  painel: number
  painel_nome: string
  grupo: string
  grupo_nome: string
  nome: string
  regra: string
  quando: string
  segundo_sinal: string
}

export interface Catalogo {
  fichas: number
  indicadores: IndicadorDoCatalogo[]
  entrada: EntradaDoCatalogo[]
  alertas: AlertaDoCatalogo[]
  codigos: CodigoTravado[]
}

const doisDigitos = (n: number) => String(n).padStart(2, '0')
const ordenarPorCodigo = <T extends { codigo: string }>(itens: T[]): T[] =>
  [...itens].sort((a, b) => a.codigo.localeCompare(b.codigo, 'en', { numeric: true }))

/** Dá o código de cada item: reaproveita o que a trava já deu a esse nome; senão, o próximo número livre. */
class Numerador {
  private readonly livresPorChave = new Map<string, CodigoTravado[]>()
  private readonly maiorPorPrefixo = new Map<string, number>()
  private readonly usados = new Set<string>()
  readonly vigentes: CodigoTravado[] = []

  constructor(private readonly trava: readonly CodigoTravado[]) {
    for (const travado of trava) {
      const chave = Numerador.chave(travado.tipo, travado.painel, travado.nome)
      this.livresPorChave.set(chave, [...(this.livresPorChave.get(chave) ?? []), travado])
      this.anotar(travado.codigo)
    }
  }

  private static chave(tipo: TipoDeCodigo, painel: number, nome: string): string {
    return `${tipo}|${painel}|${nome}`
  }

  private anotar(codigo: string): void {
    const achado = /^(.*?)(\d+)$/.exec(codigo)
    if (!achado) throw new Error(`código fora do formato na trava: "${codigo}"`)
    const prefixo = achado[1] ?? ''
    this.maiorPorPrefixo.set(prefixo, Math.max(this.maiorPorPrefixo.get(prefixo) ?? 0, Number(achado[2])))
    this.usados.add(codigo)
  }

  /** Código já travado para este nome; com nome repetido no painel, prefere o da mesma família ou grupo. */
  travado(tipo: TipoDeCodigo, painel: number, nome: string, prefixo: string): string | undefined {
    const livres = this.livresPorChave.get(Numerador.chave(tipo, painel, nome)) ?? []
    const indice = Math.max(
      0,
      livres.findIndex((t) => t.codigo.startsWith(prefixo)),
    )
    const [escolhido] = livres.splice(indice, 1)
    if (!escolhido) return undefined
    this.vigentes.push({ ...escolhido, estado: 'ativo' })
    return escolhido.codigo
  }

  novo(tipo: TipoDeCodigo, painel: number, nome: string, prefixo: string): string {
    const numero = (this.maiorPorPrefixo.get(prefixo) ?? 0) + 1
    const codigo = `${prefixo}${doisDigitos(numero)}`
    if (this.usados.has(codigo)) throw new Error(`código repetido: ${codigo}`)
    this.anotar(codigo)
    this.vigentes.push({ codigo, tipo, painel, nome, estado: 'ativo' })
    return codigo
  }

  /** Vigentes mais os que saíram das fichas (aposentados): nenhum código some da trava. */
  travaNova(): CodigoTravado[] {
    const ativos = new Set(this.vigentes.map((v) => v.codigo))
    const aposentados = this.trava
      .filter((t) => !ativos.has(t.codigo))
      .map((t): CodigoTravado => ({ ...t, estado: 'aposentado' }))
    return ordenarPorCodigo([...this.vigentes, ...aposentados])
  }
}

interface Pendente {
  tipo: TipoDeCodigo
  painel: number
  nome: string
  prefixo: string
  registrar: (codigo: string) => void
}

export function gerarCatalogo(fichas: readonly Ficha[], trava: readonly CodigoTravado[] = []): Catalogo {
  const indicadores: IndicadorDoCatalogo[] = []
  const entrada: EntradaDoCatalogo[] = []
  const alertas: AlertaDoCatalogo[] = []
  const pendentes: Pendente[] = []

  for (const ficha of [...fichas].sort((a, b) => a.n - b.n)) {
    const painel = `P${doisDigitos(ficha.n)}`
    const base = { painel: ficha.n, painel_nome: ficha.nome }

    ficha.entrada.forEach((numero) => {
      pendentes.push({
        tipo: 'entrada',
        painel: ficha.n,
        nome: numero.nome,
        prefixo: `${painel}.E.`,
        registrar: (codigo) => entrada.push({ codigo, ...base, nome: numero.nome, o_que_e: numero.o_que_e }),
      })
    })

    ficha.familias.forEach((familia, f) => {
      const codigoDaFamilia = `F${f + 1}`
      for (const texto of familia.indicadores) {
        const { nome, definicao } = separarIndicador(texto)
        pendentes.push({
          tipo: 'indicador',
          painel: ficha.n,
          nome,
          prefixo: `${painel}.${codigoDaFamilia}.I`,
          registrar: (codigo) =>
            indicadores.push({
              codigo,
              ...base,
              familia: codigoDaFamilia,
              familia_pergunta: familia.pergunta,
              nome,
              definicao,
            }),
        })
      }
    })

    const grupos = [{ grupo: '', alertas: ficha.alertas }, ...(ficha.grupos_de_alerta ?? [])]
    grupos.forEach((grupo, g) => {
      const codigoDoGrupo = `G${g}`
      for (const alerta of grupo.alertas) {
        pendentes.push({
          tipo: 'alerta',
          painel: ficha.n,
          nome: alerta.nome,
          prefixo: `A-${painel}-${codigoDoGrupo}-`,
          registrar: (codigo) =>
            alertas.push({
              codigo,
              ...base,
              grupo: codigoDoGrupo,
              grupo_nome: grupo.grupo,
              nome: alerta.nome,
              regra: alerta.regra,
              quando: alerta.quando,
              segundo_sinal: alerta.segundo_sinal ?? '',
            }),
        })
      }
    })
  }

  // Primeiro quem já tem código travado; só depois os novos, para um novo nunca tomar número de um antigo.
  const numerador = new Numerador(trava)
  const semCodigo: Pendente[] = []
  for (const pendente of pendentes) {
    const codigo = numerador.travado(pendente.tipo, pendente.painel, pendente.nome, pendente.prefixo)
    if (codigo) pendente.registrar(codigo)
    else semCodigo.push(pendente)
  }
  for (const pendente of semCodigo) {
    pendente.registrar(numerador.novo(pendente.tipo, pendente.painel, pendente.nome, pendente.prefixo))
  }

  return {
    fichas: fichas.length,
    indicadores: ordenarPorCodigo(indicadores),
    entrada: ordenarPorCodigo(entrada),
    alertas: ordenarPorCodigo(alertas),
    codigos: numerador.travaNova(),
  }
}

const sql = (texto: string) => `'${texto.replace(/'/g, "''")}'`
const sqlOuNulo = (texto: string) => (texto === '' ? 'null' : sql(texto))

const CABECALHO_SQL = [
  '-- Gerado por scripts/gerar-catalogo.ts a partir de docs/paineis/fichas/. Não edite à mão:',
  '-- mude a ficha e rode `npm run catalogo:gerar`. Carga idempotente por código, sem valor de negócio.',
]

function cargaDeIndicadores(catalogo: Catalogo): string {
  const aposentados = new Set(catalogo.codigos.filter((c) => c.estado === 'aposentado').map((c) => c.codigo))
  const linhas = [
    ...catalogo.entrada.map((e) => ({ codigo: e.codigo, painel: e.painel, familia: 'E', nome: e.nome, entrada: true })),
    ...catalogo.indicadores.map((i) => ({ ...i, entrada: false })),
    ...catalogo.codigos
      .filter((c) => c.estado === 'aposentado' && c.tipo !== 'alerta')
      .map((c) => ({
        codigo: c.codigo,
        painel: c.painel,
        familia: c.tipo === 'entrada' ? 'E' : (c.codigo.split('.')[1] ?? ''),
        nome: c.nome,
        entrada: c.tipo === 'entrada',
      })),
  ]
  const valores = ordenarPorCodigo(linhas).map(
    (l) =>
      `  (${sql(l.codigo)}, ${l.painel}, ${sql(l.familia)}, ${sql(l.nome)}, ${l.entrada}, ${!aposentados.has(l.codigo)})`,
  )
  return [
    ...CABECALHO_SQL,
    '-- Tabela medida.indicador: criada na etapa 085, que acrescenta unidade, sentido, fonte e tipo de agregação.',
    'insert into medida.indicador (codigo, painel, familia, nome, na_entrada, ativo) values',
    valores.join(',\n'),
    'on conflict (codigo) do update set',
    '  painel = excluded.painel,',
    '  familia = excluded.familia,',
    '  nome = excluded.nome,',
    '  na_entrada = excluded.na_entrada,',
    '  ativo = excluded.ativo;',
    '',
  ].join('\n')
}

function cargaDeAlertas(catalogo: Catalogo): string {
  const linhas = [
    ...catalogo.alertas.map((a) => ({ ...a, ativa: true })),
    ...catalogo.codigos
      .filter((c) => c.estado === 'aposentado' && c.tipo === 'alerta')
      .map((c) => ({ codigo: c.codigo, painel: c.painel, grupo_nome: '', nome: c.nome, regra: '', segundo_sinal: '', ativa: false })),
  ]
  const valores = ordenarPorCodigo(linhas).map(
    (l) =>
      `  (${sql(l.codigo)}, ${l.painel}, ${sqlOuNulo(l.grupo_nome)}, ${sql(l.nome)}, ${sql(l.regra)}, ${sqlOuNulo(l.segundo_sinal)}, ${l.ativa})`,
  )
  return [
    ...CABECALHO_SQL,
    '-- Tabela alerta.regra: criada na etapa 094, que acrescenta tipo, indicador, quando avisar, nível e chave jurídica.',
    'insert into alerta.regra (codigo, painel, grupo, nome, texto_regra, segundo_sinal_texto, ativa) values',
    valores.join(',\n'),
    'on conflict (codigo) do update set',
    '  painel = excluded.painel,',
    '  grupo = excluded.grupo,',
    '  nome = excluded.nome,',
    '  texto_regra = excluded.texto_regra,',
    '  segundo_sinal_texto = excluded.segundo_sinal_texto,',
    '  ativa = excluded.ativa;',
    '',
  ].join('\n')
}

const json = (valor: unknown) => `${JSON.stringify(valor, null, 2)}\n`

export const CAMINHO_DA_TRAVA = 'docs/paineis/catalogo/codigos.json'

/** Os seis arquivos gerados: caminho (a partir da raiz do repositório) → conteúdo. */
export function arquivosDoCatalogo(catalogo: Catalogo): Record<string, string> {
  return {
    'docs/paineis/catalogo/indicadores.json': json(catalogo.indicadores),
    'docs/paineis/catalogo/entrada.json': json(catalogo.entrada),
    'docs/paineis/catalogo/alertas.json': json(catalogo.alertas),
    [CAMINHO_DA_TRAVA]: json(catalogo.codigos),
    'supabase/carga/medida_indicador.sql': cargaDeIndicadores(catalogo),
    'supabase/carga/alerta_regra.sql': cargaDeAlertas(catalogo),
  }
}

export const RAIZ = fileURLToPath(new URL('..', import.meta.url))

export function lerFichas(raiz: string = RAIZ): Ficha[] {
  const pasta = join(raiz, 'docs/paineis/fichas')
  return readdirSync(pasta)
    .filter((nome) => /^\d{2}\.json$/.test(nome))
    .sort()
    .map((nome) => {
      try {
        return validarFicha(JSON.parse(readFileSync(join(pasta, nome), 'utf8')))
      } catch (falha) {
        throw new Error(`ficha ${nome}: ${falha instanceof Error ? falha.message : String(falha)}`, { cause: falha })
      }
    })
}

export function lerTrava(raiz: string = RAIZ): CodigoTravado[] {
  const caminho = join(raiz, CAMINHO_DA_TRAVA)
  return existsSync(caminho) ? (JSON.parse(readFileSync(caminho, 'utf8')) as CodigoTravado[]) : []
}

function principal(): void {
  const conferir = process.argv.includes('--conferir')
  const catalogo = gerarCatalogo(lerFichas(), lerTrava())
  const arquivos = arquivosDoCatalogo(catalogo)

  if (conferir) {
    const diferentes = Object.entries(arquivos)
      .filter(([caminho, conteudo]) => {
        const noDisco = join(RAIZ, caminho)
        return !existsSync(noDisco) || readFileSync(noDisco, 'utf8') !== conteudo
      })
      .map(([caminho]) => caminho)
    for (const caminho of diferentes) console.error(`- ${caminho}: difere do que as fichas geram`)
    if (diferentes.length > 0) {
      console.error('catálogo desatualizado: rode `npm run catalogo:gerar` e inclua os arquivos na PR')
      process.exit(1)
    }
  } else {
    for (const [caminho, conteudo] of Object.entries(arquivos)) {
      const noDisco = join(RAIZ, caminho)
      mkdirSync(dirname(noDisco), { recursive: true })
      writeFileSync(noDisco, conteudo)
    }
  }

  const aposentados = catalogo.codigos.filter((c) => c.estado === 'aposentado').length
  console.log(`${catalogo.fichas} fichas, ${catalogo.indicadores.length} indicadores, ${catalogo.alertas.length} alertas`)
  console.log(
    `${catalogo.entrada.length} números de entrada, ${aposentados} códigos aposentados` +
      (conferir ? '; arquivos gerados conferem com as fichas' : ''),
  )
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal()

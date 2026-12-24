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

export type Sentido = 'maior_melhor' | 'menor_melhor' | 'neutro'
export type TipoDeAgregacao = 'soma' | 'contagem' | 'mediana' | 'pior_caso' | 'ultimo_valor' | 'media'

/** O que as fichas não trazem em campo próprio. Mantido à mão em docs/paineis/catalogo/atributos.json. */
export interface AtributosDoIndicador {
  unidade?: string
  sentido?: Sentido
  fonte?: string
  tipo_agregacao?: TipoDeAgregacao
  serie_por_pessoa?: boolean
}
export type Atributos = Record<string, AtributosDoIndicador>

export const CAMINHO_DOS_ATRIBUTOS = 'docs/paineis/catalogo/atributos.json'
/** Migration que leva o catálogo ao banco (etapa 085). Depois de aplicada em produção ela não muda:
 *  ficha alterada pede carimbo novo aqui, que gera uma migration nova de recarga. */
export const MIGRATION_DA_CARGA = 'supabase/migrations/20261225100100_carga_catalogo_indicadores.sql'
const SENTIDOS: readonly string[] = ['maior_melhor', 'menor_melhor', 'neutro']
const AGREGACOES: readonly string[] = ['soma', 'contagem', 'mediana', 'pior_caso', 'ultimo_valor', 'media']
/** Unidades de tempo: média é proibida para elas (decisão Q15; a etapa 089 repete a regra no banco). */
export const UNIDADES_DE_TEMPO: readonly string[] = ['s', 'min', 'h', 'horas', 'horas_uteis', 'dias', 'dias_uteis']

export function validarAtributos(atributos: Atributos, codigosValidos: ReadonlySet<string>): void {
  for (const [codigo, a] of Object.entries(atributos)) {
    if (!codigosValidos.has(codigo)) throw new Error(`atributos.json: ${codigo} não existe no catálogo`)
    if (a.sentido !== undefined && !SENTIDOS.includes(a.sentido)) throw new Error(`atributos.json: ${codigo} com sentido inválido`)
    if (a.tipo_agregacao !== undefined && !AGREGACOES.includes(a.tipo_agregacao))
      throw new Error(`atributos.json: ${codigo} com tipo de agregação inválido`)
    if (a.tipo_agregacao === 'media' && a.unidade !== undefined && UNIDADES_DE_TEMPO.includes(a.unidade))
      throw new Error(`atributos.json: ${codigo} mede tempo e não pode usar média (use mediana e pior caso)`)
  }
}

function linhasDeIndicadores(catalogo: Catalogo) {
  return ordenarPorCodigo([
    ...catalogo.entrada.map((e) => ({ codigo: e.codigo, painel: e.painel, familia: 'E', nome: e.nome, entrada: true })),
    ...catalogo.indicadores.map((i) => ({ codigo: i.codigo, painel: i.painel, familia: i.familia, nome: i.nome, entrada: false })),
    ...catalogo.codigos
      .filter((c) => c.estado === 'aposentado' && c.tipo !== 'alerta')
      .map((c) => ({
        codigo: c.codigo,
        painel: c.painel,
        familia: c.tipo === 'entrada' ? 'E' : (c.codigo.split('.')[1] ?? ''),
        nome: c.nome,
        entrada: c.tipo === 'entrada',
      })),
  ])
}

function cargaDeIndicadores(catalogo: Catalogo, atributos: Atributos = {}): string {
  const aposentados = new Set(catalogo.codigos.filter((c) => c.estado === 'aposentado').map((c) => c.codigo))
  const linhas = linhasDeIndicadores(catalogo)
  validarAtributos(atributos, new Set(linhas.map((l) => l.codigo)))
  const valores = linhas.map((l) => {
    const a = atributos[l.codigo] ?? {}
    return (
      `  (${sql(l.codigo)}, ${l.painel}, ${sql(l.familia)}, ${sql(l.nome)}, ${sqlOuNulo(a.unidade ?? '')}, ` +
      `${sql(a.sentido ?? 'neutro')}, ${sqlOuNulo(a.fonte ?? '')}, ${sql(a.tipo_agregacao ?? 'ultimo_valor')}, ` +
      `${a.serie_por_pessoa === true}, ${l.entrada}, ${!aposentados.has(l.codigo)})`
    )
  })
  return [
    ...CABECALHO_SQL,
    '-- Tabela medida.indicador: mínimo da etapa 064, completada na etapa 085 (unidade, sentido, fonte, agregação).',
    'insert into medida.indicador (codigo, painel, familia, nome, unidade, sentido, fonte, tipo_agregacao, serie_por_pessoa, na_entrada, ativo) values',
    valores.join(',\n'),
    'on conflict (codigo) do update set',
    '  painel = excluded.painel,',
    '  familia = excluded.familia,',
    '  nome = excluded.nome,',
    '  unidade = excluded.unidade,',
    '  sentido = excluded.sentido,',
    '  fonte = excluded.fonte,',
    '  tipo_agregacao = excluded.tipo_agregacao,',
    '  serie_por_pessoa = excluded.serie_por_pessoa,',
    '  na_entrada = excluded.na_entrada,',
    '  ativo = excluded.ativo;',
    '',
  ].join('\n')
}

function migrationDaCarga(catalogo: Catalogo, atributos: Atributos): string {
  return [
    '-- Etapa 085 · lote F4-1 · carga do catálogo de indicadores e números de entrada gerado das 13 fichas.',
    '-- GERADO por `npm run catalogo:gerar` (scripts/gerar-catalogo.ts). Idempotente: reaplicar não duplica.',
    `-- Verificação: ${MIGRATION_DA_CARGA.split('/').pop()?.replace(/\.sql$/, '.verify.sql')} · Reversão: supabase/rollback/${MIGRATION_DA_CARGA.split('/').pop()?.replace(/\.sql$/, '.down.sql')}`,
    '',
    cargaDeIndicadores(catalogo, atributos).split('\n').slice(CABECALHO_SQL.length + 1).join('\n'),
  ].join('\n')
}

function verificacaoDaCarga(catalogo: Catalogo, atributos: Atributos): string {
  const linhas = linhasDeIndicadores(catalogo)
  const porPainel = new Map<number, number>()
  for (const l of linhas) porPainel.set(l.painel, (porPainel.get(l.painel) ?? 0) + 1)
  const esperado = [...porPainel.entries()].sort((a, b) => a[0] - b[0]).map(([p, n]) => `(${p}, ${n})`).join(', ')
  const comUnidade = Object.values(atributos).filter((a) => a.unidade !== undefined).length
  return [
    `-- Verifica ${MIGRATION_DA_CARGA.split('/').pop()}. Só lê. Cada linha devolve \`ok: …\` ou \`FALHOU: motivo\`.`,
    '-- GERADO por `npm run catalogo:gerar`.',
    `select case when count(*) = 0 then 'ok: ${linhas.length} códigos no catálogo, a contagem de cada painel confere com as fichas'`,
    `            else 'FALHOU: contagem diferente das fichas nos painéis ' || string_agg(e.painel::text, ', ' order by e.painel) end`,
    `from (values ${esperado}) as e (painel, n)`,
    'left join (select painel, count(*) as n from medida.indicador group by painel) c on c.painel = e.painel and c.n = e.n',
    'where c.painel is null;',
    '',
    `select case when count(*) = ${catalogo.entrada.length} then 'ok: ${catalogo.entrada.length} números de entrada marcados'`,
    `            else 'FALHOU: esperados ${catalogo.entrada.length} números de entrada ativos, achados ' || count(*) end`,
    'from medida.indicador where na_entrada and ativo;',
    '',
    `select case when count(*) >= ${comUnidade} then 'ok: ${comUnidade} códigos com unidade declarada; os demais aguardam a ficha dizer a unidade'`,
    `            else 'FALHOU: esperados ao menos ${comUnidade} códigos com unidade, achados ' || count(*) end`,
    'from medida.indicador where unidade is not null;',
    '',
  ].join('\n')
}

export type TipoDeRegra = 'limite_simples' | 'segundo_sinal' | 'horario' | 'zona' | 'repeticao'
export type QuandoAvisar = 'na_hora' | 'resumo_8h' | 'so_painel' | 'lista_presenca'

/** O que liga uma regra ao indicador que ela vigia (docs/paineis/catalogo/atributos.json, seção "alertas"). */
export interface AtributosDoAlerta {
  indicador?: string
  comparacao?: 'maior' | 'maior_igual' | 'menor' | 'menor_igual'
  confirmacao_min?: number
  grupo_destinatario?: string
}
export type AtributosDeAlertas = Record<string, AtributosDoAlerta>
export const MIGRATION_DAS_REGRAS = 'supabase/migrations/20261225101200_carga_alerta_regras.sql'

/** Classificação lida do texto livre da ficha. É leitura por palavras, conferida pelo teste 094; a ficha manda. */
export function classificarAlerta(a: AlertaDoCatalogo): {
  tipo: TipoDeRegra
  quando: QuandoAvisar
  condicao: string
  nivel: 'setor' | 'posto' | 'pessoa'
  chaveJuridica: string
  segurancaFisica: boolean
  grupoDestinatario: string
  limite: { valor: number; unidade: string; proposta: boolean } | null
} {
  const quandoTexto = a.quando.trim()
  const q = quandoTexto.toLowerCase()
  const quando: QuandoAvisar = q.includes('lista diária de presença')
    ? 'lista_presenca'
    : q.startsWith('na hora')
      ? 'na_hora'
      : q.startsWith('resumo')
        ? 'resumo_8h'
        : 'so_painel'
  // O que sobra depois do canal principal é a condição que muda o canal.
  const condicao = quandoTexto.replace(/^(na hora|resumo das 8h|só no painel)\s*/i, '').replace(/^[;,]\s*/, '').trim()
  const regra = a.regra.toLowerCase()
  const temSegundoSinal = a.segundo_sinal.trim() !== '' && !/^n[aã]o precisa/i.test(a.segundo_sinal.trim())
  const tipo: TipoDeRegra = temSegundoSinal
    ? 'segundo_sinal'
    : /\d+ ou mais (dias|vezes)|dias de \d+|dias da semana|em \d+ dias dentro|repetid|recorrent|reincid|seguidas/.test(regra)
      ? 'repeticao'
      : a.painel === 12 && /zona|doca|portão|setor|posto|câmera/.test(regra)
        ? 'zona'
        : /fora d[oae] (horário|expediente|jornada)|em horário comercial|no expediente|horas úteis/.test(regra)
          ? 'horario'
          : 'limite_simples'
  const individual = a.painel === 12 && /^individual/i.test(a.grupo_nome)
  const nivel = individual ? 'pessoa' : a.painel === 12 && /posto|doca|portão|máquina/.test(a.nome.toLowerCase()) ? 'posto' : 'setor'
  const furto = (a.painel === 11 && ['G1', 'G2'].includes(a.grupo)) || (a.painel === 12 && ['G1', 'G2'].includes(a.grupo))
  const grupoDestinatario = individual
    ? 'so_master'
    : furto
      ? 'risco_furto'
      : a.painel === 12 && a.grupo === 'G3'
        ? 'posto_critico_descoberto'
        : 'dono'
  const numero = /(\d+(?:[.,]\d+)?)\s*(%|minutos?|horas? úteis|horas?|dias? úteis|dias?|vezes|falhas|arquivos|registros|páginas|pontos|pessoas|conversas|semanas|MB)?/.exec(a.regra)
  const limite = numero
    ? { valor: Number(numero[1]?.replace(',', '.')), unidade: numero[2] ?? '', proposta: /proposta inicial|ajustável/i.test(a.regra) }
    : null
  return {
    tipo,
    quando,
    condicao,
    nivel,
    chaveJuridica: individual ? 'tempo_fora_por_pessoa' : '',
    segurancaFisica: /segurança física/i.test(a.quando),
    grupoDestinatario,
    limite,
  }
}

const COLUNAS_DA_REGRA =
  'codigo, painel, grupo, nome, texto_regra, tipo, indicador, comparacao, confirmacao_min, segundo_sinal_texto, quando_avisar, condicao_na_hora, nivel, chave_juridica, seguranca_fisica, grupo_destinatario, ativa'

function cargaDeAlertas(catalogo: Catalogo, atributos: AtributosDeAlertas = {}): string {
  const codigos = new Set(catalogo.alertas.map((a) => a.codigo))
  const indicadores = new Set(linhasDeIndicadores(catalogo).map((l) => l.codigo))
  for (const [codigo, a] of Object.entries(atributos)) {
    if (!codigos.has(codigo)) throw new Error(`atributos.json: alerta ${codigo} não existe no catálogo`)
    if (a.indicador !== undefined && !indicadores.has(a.indicador)) throw new Error(`atributos.json: ${codigo} aponta para indicador inexistente`)
  }
  const ativas = ordenarPorCodigo(catalogo.alertas).map((a) => {
    const c = classificarAlerta(a)
    const x = atributos[a.codigo] ?? {}
    return (
      `  (${sql(a.codigo)}, ${a.painel}, ${sqlOuNulo(a.grupo_nome)}, ${sql(a.nome)}, ${sql(a.regra)}, ${sql(c.tipo)}, ${sqlOuNulo(x.indicador ?? '')}, ` +
      `${sql(x.comparacao ?? 'maior')}, ${x.confirmacao_min ?? 'null'}, ${sqlOuNulo(a.segundo_sinal)}, ${sql(c.quando)}, ${sqlOuNulo(c.condicao)}, ` +
      `${sql(c.nivel)}, ${sqlOuNulo(c.chaveJuridica)}, ${c.segurancaFisica}, ${sql(x.grupo_destinatario ?? c.grupoDestinatario)}, true)`
    )
  })
  const aposentadas = catalogo.codigos
    .filter((c) => c.estado === 'aposentado' && c.tipo === 'alerta')
    .map(
      (c) =>
        `  (${sql(c.codigo)}, ${c.painel}, null, ${sql(c.nome)}, '', 'limite_simples', null, 'maior', null, null, 'so_painel', null, 'setor', null, false, 'dono', false)`,
    )
  const limites = ordenarPorCodigo(catalogo.alertas).flatMap((a) => {
    const c = classificarAlerta(a)
    if (!c.limite) return []
    const ficha = `ficha ${String(a.painel).padStart(2, '0')} (primeiro número do texto da regra)`
    return [
      `  (${sql(a.codigo)}, 'limite principal', ${c.limite.valor}, ${sqlOuNulo(c.limite.unidade)}, ${sql(ficha)}, ${sql(c.limite.proposta ? 'proposta_inicial' : 'vigente')})`,
    ]
  })
  return [
    ...CABECALHO_SQL,
    '-- Tabela alerta.regra: criada na etapa 094. Tipo, canal, nível e limite são lidos do texto livre da ficha.',
    `insert into alerta.regra (${COLUNAS_DA_REGRA}) values`,
    [...ativas, ...aposentadas].sort().join(',\n'),
    'on conflict (codigo) do update set',
    COLUNAS_DA_REGRA.split(', ')
      .filter((c) => c !== 'codigo')
      .map((c) => `  ${c} = excluded.${c}`)
      .join(',\n') + ';',
    '',
    "select set_config('p360.motivo', 'carga dos limites das regras de alerta a partir das fichas (etapa 094)', false);",
    'insert into config.limite_alerta (regra_codigo, nome_limite, valor, unidade, fonte, estado) values',
    limites.join(',\n'),
    'on conflict (regra_codigo, nome_limite) do nothing;',
    "select set_config('p360.motivo', '', false);",
    '',
  ].join('\n')
}

function migrationDasRegras(catalogo: Catalogo, atributos: AtributosDeAlertas): string {
  const nome = MIGRATION_DAS_REGRAS.split('/').pop() ?? ''
  return [
    '-- Etapa 094 · lote F4-2 · carga das regras de alerta e dos limites, gerada das 13 fichas.',
    '-- GERADO por `npm run catalogo:gerar` (scripts/gerar-catalogo.ts). Idempotente: reaplicar não duplica;',
    '-- limite já cadastrado não é sobrescrito (o dono pode tê-lo ajustado).',
    `-- Verificação: ${nome.replace(/\.sql$/, '.verify.sql')} · Reversão: supabase/rollback/${nome.replace(/\.sql$/, '.down.sql')}`,
    '',
    cargaDeAlertas(catalogo, atributos).split('\n').slice(CABECALHO_SQL.length + 1).join('\n'),
  ].join('\n')
}

function verificacaoDasRegras(catalogo: Catalogo): string {
  const comNumero = catalogo.alertas.filter((a) => classificarAlerta(a).limite).length
  const total = catalogo.alertas.length + catalogo.codigos.filter((c) => c.estado === 'aposentado' && c.tipo === 'alerta').length
  return [
    `-- Verifica ${MIGRATION_DAS_REGRAS.split('/').pop()}. Só lê. Cada linha devolve \`ok: …\` ou \`FALHOU: motivo\`.`,
    '-- GERADO por `npm run catalogo:gerar`.',
    `select case when count(*) = ${total} then 'ok: ${total} regras de alerta no catálogo'`,
    `            else 'FALHOU: esperadas ${total} regras em alerta.regra, achadas ' || count(*) end`,
    'from alerta.regra;',
    '',
    `select case when count(*) = ${comNumero} then 'ok: ${comNumero} regras com número têm o limite principal em config.limite_alerta'`,
    `            else 'FALHOU: esperadas ${comNumero} regras com limite principal, achadas ' || count(*) end`,
    "from alerta.regra r where exists (select 1 from config.limite_alerta l where l.regra_codigo = r.codigo and l.nome_limite = 'limite principal');",
    '',
    "select case when count(*) = 2 then 'ok: 2 regras de segurança física'",
    "            else 'FALHOU: esperadas 2 regras de segurança física, achadas ' || count(*) end",
    'from alerta.regra where seguranca_fisica;',
    '',
  ].join('\n')
}

const json = (valor: unknown) => `${JSON.stringify(valor, null, 2)}\n`

export const CAMINHO_DA_TRAVA = 'docs/paineis/catalogo/codigos.json'

/** Os arquivos gerados: caminho (a partir da raiz do repositório) → conteúdo. */
export function arquivosDoCatalogo(
  catalogo: Catalogo,
  atributos: Atributos = lerAtributos(),
  alertas: AtributosDeAlertas = lerAtributosDeAlertas(),
): Record<string, string> {
  return {
    'docs/paineis/catalogo/indicadores.json': json(catalogo.indicadores),
    'docs/paineis/catalogo/entrada.json': json(catalogo.entrada),
    'docs/paineis/catalogo/alertas.json': json(catalogo.alertas),
    [CAMINHO_DA_TRAVA]: json(catalogo.codigos),
    'supabase/carga/medida_indicador.sql': cargaDeIndicadores(catalogo, atributos),
    [MIGRATION_DA_CARGA]: migrationDaCarga(catalogo, atributos),
    [MIGRATION_DA_CARGA.replace(/\.sql$/, '.verify.sql')]: verificacaoDaCarga(catalogo, atributos),
    'supabase/carga/alerta_regra.sql': cargaDeAlertas(catalogo, alertas),
    [MIGRATION_DAS_REGRAS]: migrationDasRegras(catalogo, alertas),
    [MIGRATION_DAS_REGRAS.replace(/\.sql$/, '.verify.sql')]: verificacaoDasRegras(catalogo),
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

export function lerAtributos(raiz: string = RAIZ): Atributos {
  const caminho = join(raiz, CAMINHO_DOS_ATRIBUTOS)
  if (!existsSync(caminho)) return {}
  return (JSON.parse(readFileSync(caminho, 'utf8')) as { indicadores?: Atributos }).indicadores ?? {}
}

export function lerAtributosDeAlertas(raiz: string = RAIZ): AtributosDeAlertas {
  const caminho = join(raiz, CAMINHO_DOS_ATRIBUTOS)
  if (!existsSync(caminho)) return {}
  return (JSON.parse(readFileSync(caminho, 'utf8')) as { alertas?: AtributosDeAlertas }).alertas ?? {}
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

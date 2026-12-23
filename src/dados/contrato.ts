/**
 * Conferência de um valor contra um esquema JSON (o subconjunto que o contrato `indicadores-360` usa).
 * O esquema é a regra executável de `docs/contratos/indicadores-360/LEIAME.md`; a mesma regra roda
 * no banco em `ingestao.validar_carga`. Os dois são comparados caso a caso em `contrato.test.ts`.
 *
 * Cobre: type, enum, pattern, minLength, minimum, maximum, required, properties,
 * additionalProperties: false, items, anyOf e $ref para `#/$defs/<nome>`.
 */
export type Esquema = {
  type?: string | string[]
  enum?: unknown[]
  pattern?: string
  minLength?: number
  minimum?: number
  maximum?: number
  required?: string[]
  properties?: Record<string, Esquema>
  additionalProperties?: boolean
  items?: Esquema
  anyOf?: Esquema[]
  $ref?: string
  $defs?: Record<string, Esquema>
}

function tipoDe(valor: unknown): string {
  if (valor === null) return 'null'
  if (Array.isArray(valor)) return 'array'
  if (typeof valor === 'number') return Number.isInteger(valor) ? 'integer' : 'number'
  return typeof valor
}

function tipoAceito(esperado: string, valor: unknown): boolean {
  const tipo = tipoDe(valor)
  return esperado === tipo || (esperado === 'number' && tipo === 'integer')
}

/** Devolve os problemas encontrados, cada um com o caminho do campo. Lista vazia = válido. */
export function problemasDoEsquema(esquema: Esquema, valor: unknown, raiz: Esquema = esquema, caminho = '$'): string[] {
  if (esquema.$ref) {
    const nome = esquema.$ref.replace('#/$defs/', '')
    const alvo = raiz.$defs?.[nome]
    return alvo ? problemasDoEsquema(alvo, valor, raiz, caminho) : [`${caminho}: referência desconhecida ${esquema.$ref}`]
  }
  if (esquema.anyOf) {
    return esquema.anyOf.some((opcao) => problemasDoEsquema(opcao, valor, raiz, caminho).length === 0)
      ? []
      : [`${caminho}: não atende a nenhuma das formas aceitas`]
  }

  const problemas: string[] = []
  if (esquema.type) {
    const tipos = Array.isArray(esquema.type) ? esquema.type : [esquema.type]
    if (!tipos.some((tipo) => tipoAceito(tipo, valor))) return [`${caminho}: tipo ${tipoDe(valor)}, esperado ${tipos.join(' ou ')}`]
  }
  if (esquema.enum && !esquema.enum.includes(valor)) problemas.push(`${caminho}: valor fora da lista`)

  if (typeof valor === 'string') {
    if (esquema.pattern && !new RegExp(esquema.pattern).test(valor)) problemas.push(`${caminho}: formato inválido`)
    if (esquema.minLength !== undefined && valor.length < esquema.minLength) problemas.push(`${caminho}: texto curto demais`)
  }
  if (typeof valor === 'number') {
    if (esquema.minimum !== undefined && valor < esquema.minimum) problemas.push(`${caminho}: abaixo do mínimo`)
    if (esquema.maximum !== undefined && valor > esquema.maximum) problemas.push(`${caminho}: acima do máximo`)
  }
  if (Array.isArray(valor) && esquema.items) {
    const itens = esquema.items
    valor.forEach((item, i) => problemas.push(...problemasDoEsquema(itens, item, raiz, `${caminho}[${i}]`)))
  }
  if (valor !== null && typeof valor === 'object' && !Array.isArray(valor)) {
    const objeto = valor as Record<string, unknown>
    for (const obrigatorio of esquema.required ?? []) {
      if (!(obrigatorio in objeto)) problemas.push(`${caminho}.${obrigatorio}: campo obrigatório ausente`)
    }
    for (const [campo, conteudo] of Object.entries(objeto)) {
      const regra = esquema.properties?.[campo]
      if (regra) problemas.push(...problemasDoEsquema(regra, conteudo, raiz, `${caminho}.${campo}`))
      else if (esquema.additionalProperties === false) problemas.push(`${caminho}.${campo}: campo fora do contrato`)
    }
  }
  return problemas
}

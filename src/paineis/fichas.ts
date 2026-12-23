// As fichas em docs/paineis/fichas/NN.json são a especificação vigente de cada painel.
// A tela importa as fichas direto de docs/ no build (sem cópia em src/), uma por rota.

export interface NumeroDeEntrada {
  nome: string
  o_que_e: string
}

export interface Familia {
  pergunta: string
  indicadores: string[]
}

export interface Alerta {
  nome: string
  regra: string
  quando: string
  segundo_sinal?: string
}

export interface GrupoDeAlerta {
  grupo: string
  alertas: Alerta[]
}

export interface Ficha {
  n: number
  nome: string
  pergunta: string
  quem_ve: string
  fontes: string[]
  estado: string
  estado_nota: string
  entrada: NumeroDeEntrada[]
  familias: Familia[]
  alertas: Alerta[]
  grupos_de_alerta?: GrupoDeAlerta[]
}

export interface PainelDoCatalogo {
  n: number
  slug: string
  nome: string
}

/** Ordem da navegação lateral. O teste confere número e nome contra cada ficha. */
export const PAINEIS: readonly PainelDoCatalogo[] = [
  { n: 1, slug: 'visao-geral', nome: 'Visão geral' },
  { n: 2, slug: 'comercial', nome: 'Comercial' },
  { n: 3, slug: 'rentabilidade', nome: 'Rentabilidade' },
  { n: 4, slug: 'financeiro', nome: 'Financeiro' },
  { n: 5, slug: 'compras', nome: 'Compras' },
  { n: 6, slug: 'estoque', nome: 'Estoque' },
  { n: 7, slug: 'gravacao', nome: 'Gravação' },
  { n: 8, slug: 'logistica', nome: 'Logística' },
  { n: 9, slug: 'comunicacao', nome: 'Comunicação' },
  { n: 10, slug: 'pessoas', nome: 'Pessoas' },
  { n: 11, slug: 'sentinela', nome: 'Sentinela' },
  { n: 12, slug: 'visao', nome: 'Visão' },
  { n: 13, slug: 'sistemas', nome: 'Sistemas' },
]

export function painelPorSlug(slug: string | undefined): PainelDoCatalogo | undefined {
  return PAINEIS.find((p) => p.slug === slug)
}

// Dentro de função para o gerador do catálogo (Node, sem Vite) poder importar este arquivo.
const carregadores = () =>
  import.meta.glob<unknown>('../../docs/paineis/fichas/*.json', {
    import: 'default',
  })

const ehTexto = (v: unknown): v is string => typeof v === 'string' && v.trim() !== ''
const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function listaDe(v: unknown, campo: string, itemValido: (i: unknown) => boolean): void {
  if (!Array.isArray(v)) throw new Error(`campo "${campo}" precisa ser uma lista`)
  v.forEach((item, i) => {
    if (!itemValido(item)) throw new Error(`campo "${campo}", item ${i + 1}: formato inesperado`)
  })
}

const alertaValido = (a: unknown): boolean =>
  ehObjeto(a) &&
  ehTexto(a.nome) &&
  ehTexto(a.regra) &&
  ehTexto(a.quando) &&
  (a.segundo_sinal === undefined || typeof a.segundo_sinal === 'string')

/** Confere os campos que a tela usa. Lança erro dizendo qual campo está fora do formato. */
export function validarFicha(bruta: unknown): Ficha {
  if (!ehObjeto(bruta)) throw new Error('a ficha precisa ser um objeto')
  if (typeof bruta.n !== 'number' || !Number.isInteger(bruta.n)) {
    throw new Error('campo "n" precisa ser um número inteiro')
  }
  for (const campo of ['nome', 'pergunta', 'quem_ve', 'estado', 'estado_nota'] as const) {
    if (!ehTexto(bruta[campo])) throw new Error(`campo "${campo}" precisa ser um texto`)
  }
  listaDe(bruta.fontes, 'fontes', ehTexto)
  listaDe(bruta.entrada, 'entrada', (e) => ehObjeto(e) && ehTexto(e.nome) && ehTexto(e.o_que_e))
  listaDe(
    bruta.familias,
    'familias',
    (f) =>
      ehObjeto(f) && ehTexto(f.pergunta) && Array.isArray(f.indicadores) && f.indicadores.every(ehTexto),
  )
  listaDe(bruta.alertas, 'alertas', alertaValido)
  if (bruta.grupos_de_alerta !== undefined) {
    listaDe(
      bruta.grupos_de_alerta,
      'grupos_de_alerta',
      (g) =>
        ehObjeto(g) && ehTexto(g.grupo) && Array.isArray(g.alertas) && g.alertas.every(alertaValido),
    )
  }
  return bruta as unknown as Ficha
}

export async function carregarFicha(painel: PainelDoCatalogo): Promise<Ficha> {
  const arquivo = `../../docs/paineis/fichas/${String(painel.n).padStart(2, '0')}.json`
  const carregar = carregadores()[arquivo]
  if (!carregar) throw new Error(`ficha do painel ${painel.nome} não encontrada`)
  const ficha = validarFicha(await carregar())
  if (ficha.n !== painel.n) {
    throw new Error(`a ficha ${arquivo} traz o número ${ficha.n}, esperado ${painel.n}`)
  }
  return ficha
}

/** Nas fichas o indicador vem como "Nome — definição". */
export function separarIndicador(texto: string): { nome: string; definicao: string } {
  const corte = texto.indexOf(' — ')
  if (corte < 0) return { nome: texto.trim(), definicao: '' }
  return { nome: texto.slice(0, corte).trim(), definicao: texto.slice(corte + 3).trim() }
}

/** Alertas soltos e alertas agrupados (Sentinela e Visão) no mesmo formato para a tela. */
export function gruposDeAlerta(ficha: Ficha): GrupoDeAlerta[] {
  const grupos = [...(ficha.grupos_de_alerta ?? [])]
  if (ficha.alertas.length > 0) grupos.unshift({ grupo: '', alertas: ficha.alertas })
  return grupos.filter((g) => g.alertas.length > 0)
}

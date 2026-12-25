// O recorte da tela (período, empresa, nível e demais filtros) mora no endereço: sobrevive a recarregar
// e pode ser reaberto. Vale para os números principais e o detalhe do painel (Q54).
import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { useSearchParams } from 'react-router-dom'

export const TODAS_AS_EMPRESAS = 'todas'

/** O painel abre em "este mês", contra o mês anterior e a meta (Q29); o dono muda em `periodo.padrao` (administração). */
export const PERIODOS = [
  { id: 'hoje', rotulo: 'Hoje' },
  { id: 'esta-semana', rotulo: 'Esta semana' },
  { id: 'este-mes', rotulo: 'Este mês' },
  { id: 'mes-anterior', rotulo: 'Mês anterior' },
  { id: 'este-trimestre', rotulo: 'Este trimestre' },
  { id: 'este-ano', rotulo: 'Este ano' },
] as const

export type Periodo = (typeof PERIODOS)[number]['id']

export const PERIODO_PADRAO: Periodo = 'este-mes'

/** O id do seletor da tela na palavra que o motor entende. */
export const PERIODO_DO_MOTOR: Readonly<Record<string, string>> = {
  hoje: 'hoje',
  'esta-semana': 'esta_semana',
  'este-mes': 'este_mes',
  'mes-anterior': 'mes_anterior',
  'este-trimestre': 'este_trimestre',
  'este-ano': 'este_ano',
}

// O período com que o painel abre, lido de `config.parametro`. Até a leitura voltar, vale PERIODO_PADRAO.
let periodoPadrao: Periodo = PERIODO_PADRAO
const ouvintes = new Set<() => void>()

/** Recebe a palavra do banco (`este_mes`). Palavra desconhecida ou nula: volta ao padrão da tela. */
export function definirPeriodoPadrao(doBanco: string | null): void {
  const achado = PERIODOS.find((p) => PERIODO_DO_MOTOR[p.id] === doBanco)
  const novo = achado ? achado.id : PERIODO_PADRAO
  if (novo === periodoPadrao) return
  periodoPadrao = novo
  ouvintes.forEach((avisar) => avisar())
}

function usePeriodoPadrao(): Periodo {
  return useSyncExternalStore(
    (avisar) => {
      ouvintes.add(avisar)
      return () => ouvintes.delete(avisar)
    },
    () => periodoPadrao,
  )
}

const TODOS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]

/**
 * Em quais painéis cada filtro vale: espelho de `medida.dimensao_painel` (o teste compara com a
 * migration). `setor` é o "departamento" do banco.
 */
export const PAINEIS_DO_FILTRO = {
  empresa: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  unidade: [5, 6, 7, 8, 10, 11, 12],
  setor: TODOS,
  pessoa: TODOS,
  cargo: [10, 11, 12],
  turno: [10, 12],
  cliente: [1, 2, 3, 4, 6, 7, 8, 9],
  ramo: [1, 2, 3, 4, 6, 7, 8, 9],
  produto: [2, 3, 5, 6, 7],
  fornecedor: [1, 2, 3, 4, 5, 6, 8, 9],
  pedido: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12],
  canal: [2, 9, 11],
  tecnica: [2, 3, 7],
  maquina: [7],
  transportadora: [1, 3, 8, 12],
  rota: [3, 8],
  camera: [12],
  sistema: [13],
  etapa: [1],
} as const satisfies Record<string, readonly number[]>

export type Filtro = keyof typeof PAINEIS_DO_FILTRO
/** Os filtros que não têm campo próprio no recorte (empresa, departamento e pessoa têm). */
export type OutroFiltro = Exclude<Filtro, 'empresa' | 'setor' | 'pessoa'>

export const OUTROS_FILTROS = Object.keys(PAINEIS_DO_FILTRO).filter(
  (f): f is OutroFiltro => f !== 'empresa' && f !== 'setor' && f !== 'pessoa',
)

export const valeNoPainel = (filtro: Filtro, painel: number): boolean => (PAINEIS_DO_FILTRO[filtro] as readonly number[]).includes(painel)

export type Nivel = 'empresa' | 'departamento' | 'pessoa'

export interface Recorte {
  /** `todas` ou o código da empresa emissora (a lista vem de `api.opcoes_filtro`). */
  empresa: string
  periodo: string
  nivel: Nivel
  setor: string | null
  pessoa: string | null
  /** Só os filtros escolhidos: chave ausente = sem filtro. */
  filtros?: Readonly<Partial<Record<OutroFiltro, string>>>
}

const ehPeriodo = (id: string | null): id is Periodo => PERIODOS.some((p) => p.id === id)

/** Lê o recorte dos parâmetros do endereço. Valor ausente ou estranho cai no padrão. */
export function recorteDe(parametros: URLSearchParams): Recorte {
  const setor = parametros.get('setor') || null
  const pessoa = parametros.get('pessoa') || null
  const periodo = parametros.get('periodo')
  const filtros: Partial<Record<OutroFiltro, string>> = {}
  for (const filtro of OUTROS_FILTROS) {
    const valor = parametros.get(filtro)
    if (valor) filtros[filtro] = valor
  }
  return {
    empresa: parametros.get('empresa') || TODAS_AS_EMPRESAS,
    periodo: ehPeriodo(periodo) ? periodo : periodoPadrao,
    nivel: pessoa ? 'pessoa' : setor ? 'departamento' : 'empresa',
    setor,
    pessoa,
    filtros,
  }
}

/** Escreve o recorte nos parâmetros, sem mexer nos demais. Valor padrão não suja o endereço. */
export function comRecorte(atuais: URLSearchParams, recorte: Recorte): URLSearchParams {
  const proximos = new URLSearchParams(atuais)
  const escrever = (chave: string, valor: string | null | undefined, padrao?: string) => {
    if (!valor || valor === padrao) proximos.delete(chave)
    else proximos.set(chave, valor)
  }
  escrever('empresa', recorte.empresa, TODAS_AS_EMPRESAS)
  escrever('periodo', recorte.periodo, periodoPadrao)
  escrever('setor', recorte.setor)
  escrever('pessoa', recorte.pessoa)
  escrever('nivel', recorte.pessoa ? 'pessoa' : recorte.setor ? 'departamento' : null)
  for (const filtro of OUTROS_FILTROS) escrever(filtro, recorte.filtros?.[filtro])
  return proximos
}

/**
 * O recorte como ele vale num painel: filtro que não existe ali não é aplicado. A empresa continua
 * no endereço (é do topo, como o período), mas os painéis sem empresa leem o consolidado.
 */
export function recorteNoPainel(recorte: Recorte, painel: number): Recorte {
  const filtros: Partial<Record<OutroFiltro, string>> = {}
  for (const filtro of OUTROS_FILTROS) {
    const valor = recorte.filtros?.[filtro]
    if (valor && valeNoPainel(filtro, painel)) filtros[filtro] = valor
  }
  return { ...recorte, empresa: valeNoPainel('empresa', painel) ? recorte.empresa : TODAS_AS_EMPRESAS, filtros }
}

/** O valor escolhido de um filtro, ou `null`. */
export function valorDoFiltro(recorte: Recorte, filtro: Filtro): string | null {
  if (filtro === 'empresa') return recorte.empresa === TODAS_AS_EMPRESAS ? null : recorte.empresa
  if (filtro === 'setor') return recorte.setor
  if (filtro === 'pessoa') return recorte.pessoa
  return recorte.filtros?.[filtro] ?? null
}

/** Há algum filtro aplicado além do período? */
export function temFiltro(recorte: Recorte): boolean {
  return recorte.empresa !== TODAS_AS_EMPRESAS || !!recorte.setor || !!recorte.pessoa || Object.keys(recorte.filtros ?? {}).length > 0
}

/** Tira todos os filtros; o período fica. */
export const semFiltros = (recorte: Recorte): Recorte => ({
  empresa: TODAS_AS_EMPRESAS,
  periodo: recorte.periodo,
  nivel: 'empresa',
  setor: null,
  pessoa: null,
  filtros: {},
})

/** Aplica a escolha de um filtro (`null` = tirar). Trocar o departamento solta a pessoa e o cargo. */
export function comFiltro(recorte: Recorte, filtro: Filtro, valor: string | null): Recorte {
  if (filtro === 'empresa') return { ...recorte, empresa: valor || TODAS_AS_EMPRESAS }
  if (filtro === 'pessoa') return { ...recorte, pessoa: valor || null }
  const filtros = { ...recorte.filtros }
  if (filtro === 'setor') {
    delete filtros.cargo
    return { ...recorte, setor: valor || null, pessoa: null, filtros }
  }
  if (valor) filtros[filtro] = valor
  else delete filtros[filtro]
  return { ...recorte, filtros }
}

/**
 * O recorte que acompanha a troca de painel: período e empresa sempre; os demais filtros só quando
 * valem no painel de destino. Sem destino conhecido, vai tudo.
 */
export function buscaDoRecorte(atuais: URLSearchParams, destino?: number): string {
  const recorte = recorteDe(atuais)
  const filtros = destino === undefined ? recorte.filtros : recorteNoPainel(recorte, destino).filtros
  const busca = comRecorte(new URLSearchParams(), { ...recorte, filtros }).toString()
  return busca && `?${busca}`
}

export function useBuscaDoRecorte(): (destino?: number) => string {
  const [parametros] = useSearchParams()
  return useCallback((destino?: number) => buscaDoRecorte(parametros, destino), [parametros])
}

export function useRecorte() {
  const [parametros, setParametros] = useSearchParams()
  const padrao = usePeriodoPadrao()
  // `padrao` entra porque recorteDe lê o período padrão quando o endereço não traz um.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recorte = useMemo(() => recorteDe(parametros), [parametros, padrao])

  /** Troca empresa ou período, mantendo o resto. */
  const mudar = useCallback(
    (parcial: Partial<Pick<Recorte, 'empresa' | 'periodo'>>) => {
      setParametros((atuais) => comRecorte(atuais, { ...recorteDe(atuais), ...parcial }), { replace: true })
    },
    [setParametros],
  )

  /** Escolhe ou tira um filtro. Na pessoa, o departamento dela vem junto. Entra no histórico. */
  const filtrar = useCallback(
    (filtro: Filtro, valor: string | null, departamento?: string | null) => {
      setParametros((atuais) => {
        const atual = recorteDe(atuais)
        const proximo = comFiltro(atual, filtro, valor)
        return comRecorte(atuais, filtro === 'pessoa' && valor && departamento ? { ...proximo, setor: departamento } : proximo)
      })
    },
    [setParametros],
  )

  const limpar = useCallback(() => {
    setParametros((atuais) => comRecorte(atuais, semFiltros(recorteDe(atuais))))
  }, [setParametros])

  /** Desce de nível (clique no item da tela). Cria entrada no histórico: "voltar" sobe de novo. */
  const descer = useCallback(
    (destino: { setor: string; pessoa?: string | null }) => {
      setParametros((atuais) =>
        comRecorte(atuais, { ...recorteDe(atuais), setor: destino.setor, pessoa: destino.pessoa ?? null }),
      )
    },
    [setParametros],
  )

  /** Sobe para o nível pedido (clique nas migalhas), limpando o que está abaixo. */
  const subirPara = useCallback(
    (nivel: Nivel) => {
      setParametros((atuais) => {
        const atual = recorteDe(atuais)
        return comRecorte(atuais, {
          ...atual,
          setor: nivel === 'empresa' ? null : atual.setor,
          pessoa: nivel === 'pessoa' ? atual.pessoa : null,
        })
      })
    },
    [setParametros],
  )

  return { recorte, mudar, filtrar, limpar, descer, subirPara }
}

export const rotuloDe = (lista: readonly { id: string; rotulo: string }[], id: string): string =>
  lista.find((item) => item.id === id)?.rotulo ?? id

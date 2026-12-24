// Quais filtros valem no painel e que opções a sessão enxerga (`api.dimensoes`, `api.opcoes_filtro`).
import { useCallback } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type SituacaoDaLeitura } from './leituraDoMotor'
import { PAINEIS_DO_FILTRO, type Filtro } from './useRecorte'

/** Um filtro do painel. Sem opção (`opcoes` 0) ele aparece desabilitado, dizendo quem precisa enviar. */
export interface FiltroDoPainel {
  filtro: Filtro
  nome: string
  /** Sistema dono do cadastro. */
  dono: string
  opcoes: number
}

export interface Opcao {
  chave: string
  rotulo: string
  /** Departamento da pessoa ou do cargo. */
  departamento: string | null
}

export type OpcoesPorFiltro = Partial<Record<Filtro, Opcao[]>>

/** O PostgREST corta a resposta neste número de linhas: lista deste tamanho pode estar incompleta. */
export const MAXIMO_DE_OPCOES = 1000

const DONOS: Record<string, string> = {
  finance: 'Finance',
  dp: 'Departamento Pessoal',
  singu: 'Singu',
  gifts: 'Promo Gifts',
  champions: 'Champions',
  zapp: 'Zapp',
  fast: 'Fast Gravações',
  loggi: 'Loggi',
  visao: 'Visão',
  promo360: 'Promo 360',
}

/** `departamento` no banco é `setor` no endereço. */
const filtroDe = (dimensao: string): Filtro | null => {
  const nome = dimensao === 'departamento' ? 'setor' : dimensao
  return nome in PAINEIS_DO_FILTRO ? (nome as Filtro) : null
}
const dimensaoDe = (filtro: Filtro) => (filtro === 'setor' ? 'departamento' : filtro)

export async function lerDimensoes(painel: number): Promise<FiltroDoPainel[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('dimensoes', { p_painel: painel })
  if (error) throw falhaDoBanco('leitura dos filtros', error.code)
  return data.flatMap((l) => {
    const filtro = filtroDe(l.dimensao)
    return filtro ? [{ filtro, nome: l.nome, dono: DONOS[l.dono] ?? l.dono, opcoes: l.opcoes }] : []
  })
}

/** O que estreita as listas de cargo e pessoa. */
export interface Estreitamento {
  setor?: string | null
  cargo?: string | null
  unidade?: string | null
}

export async function lerOpcoes(painel: number, filtro: Filtro, estreitar: Estreitamento = {}): Promise<Opcao[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const p_recorte: Record<string, string> = {}
  if (estreitar.setor) p_recorte.setor = estreitar.setor
  if (estreitar.cargo) p_recorte.cargo = estreitar.cargo
  if (estreitar.unidade) p_recorte.unidade = estreitar.unidade
  const { data, error } = await supabase.rpc('opcoes_filtro', { p_painel: painel, p_dimensao: dimensaoDe(filtro), p_recorte })
  if (error) throw falhaDoBanco('leitura das opções do filtro', error.code)
  return data.map((l) => ({ chave: l.chave, rotulo: l.rotulo, departamento: l.departamento || null }))
}

const CINCO_MINUTOS = 300_000
const SEM_FILTROS: FiltroDoPainel[] = []
const SEM_OPCOES: OpcoesPorFiltro = {}
const pronto = (): SituacaoDaLeitura => 'pronto'

/** Os filtros do painel. `painel` nulo (fora de um painel) não consulta nada. */
export function useDimensoes(painel: number | null, ler: typeof lerDimensoes = lerDimensoes) {
  const buscar = useCallback(() => (painel === null ? Promise.resolve(SEM_FILTROS) : ler(painel)), [ler, painel])
  return useLeitura({ podeVer: painel !== null, chave: String(painel), vazio: SEM_FILTROS, ler: buscar, classificar: pronto, intervaloMs: CINCO_MINUTOS })
}

/** As opções dos filtros pedidos, uma consulta por filtro (cada uma com o seu teto de linhas). */
export function useOpcoes(painel: number | null, filtros: readonly Filtro[], estreitar: Estreitamento, ler: typeof lerOpcoes = lerOpcoes) {
  const chave = JSON.stringify([painel, filtros, estreitar.setor ?? null, estreitar.cargo ?? null, estreitar.unidade ?? null])
  const buscar = useCallback(async (): Promise<OpcoesPorFiltro> => {
    const [n, lista, setor, cargo, unidade] = JSON.parse(chave) as [number | null, Filtro[], string | null, string | null, string | null]
    if (n === null) return SEM_OPCOES
    const listas = await Promise.all(lista.map(async (f) => [f, await ler(n, f, { setor, cargo, unidade })] as const))
    return Object.fromEntries(listas)
  }, [ler, chave])
  return useLeitura({ podeVer: painel !== null, chave, vazio: SEM_OPCOES, ler: buscar, classificar: pronto, intervaloMs: CINCO_MINUTOS })
}

// O que há por trás de um número: a série dele no tempo (`api.serie`) e a lista por cliente, ramo, produto,
// setor… do maior ao menor (`api.abertura`). Só lê; nada é somado nem estimado na tela.
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura } from './leituraDoMotor'
import { AUSENTE_NO_BANCO } from './useIndicadores'

export interface PontoDaSerie {
  dia: string
  valor: number
  /** `agora` e `dia` = um valor por dia; `semana` e `mes` = acumulado até o dia. */
  periodoTipo: string
}

export interface Corte {
  dimensao: string
  nome: string
}

export interface LinhaDaAbertura {
  chave: string
  rotulo: string
  valor: number
  unidade: string | null
  fonte: string
  geradoEm: string
  referenciaAbrir: string | null
  /** Quantas há ao todo; a lista vem cortada em `MAXIMO_DA_ABERTURA`. */
  total: number
}

export const MAXIMO_DA_ABERTURA = 50
export const MAXIMO_DE_CASOS = 100
export const DIAS_DA_SERIE = 90

/** `null`: o banco ainda não tem a função (migration por aplicar) ou não há ambiente. */
export async function lerSerie(painel: number, codigo: string, recorte: Record<string, string>): Promise<PontoDaSerie[] | null> {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('serie', { p_painel: painel, p_codigo: codigo, p_recorte: recorte, p_dias: DIAS_DA_SERIE })
  if (error?.code === AUSENTE_NO_BANCO) return null
  if (error) throw falhaDoBanco('histórico do número', error.code)
  return data.map((l) => ({ dia: l.dia, valor: l.valor, periodoTipo: l.periodo_tipo }))
}

export async function lerCortes(painel: number, codigo: string): Promise<Corte[] | null> {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('dimensoes_do_numero', { p_painel: painel, p_codigo: codigo })
  if (error?.code === AUSENTE_NO_BANCO) return null
  if (error) throw falhaDoBanco('cortes do número', error.code)
  return data.map((l) => ({ dimensao: l.dimensao, nome: l.nome }))
}

export async function lerAbertura(painel: number, codigo: string, dimensao: string, recorte: Record<string, string>, periodo: string): Promise<LinhaDaAbertura[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('abertura', {
    p_painel: painel,
    p_codigo: codigo,
    p_dimensao: dimensao,
    p_recorte: recorte,
    p_periodo: { periodo },
    p_limite: MAXIMO_DA_ABERTURA,
  })
  if (error) throw falhaDoBanco('lista do número', error.code)
  return data.map((l) => ({
    chave: l.chave,
    rotulo: l.rotulo,
    valor: l.valor,
    unidade: l.unidade,
    fonte: l.fonte,
    geradoEm: l.gerado_em,
    referenciaAbrir: (l.referencia_abrir as string | null) ?? null,
    total: l.total,
  }))
}

export interface CasoLido {
  quando: string
  aberto: boolean
  pessoa: string | null
  cliente: string | null
  tipo: string | null
  valor: number | null
  unidade: string | null
  referenciaAbrir: string | null
  fonte: string
  geradoEm: string
  total: number
}

/** Os casos por trás do número. `null`: o banco ainda não tem a função. */
export async function lerCasos(painel: number, codigo: string, recorte: Record<string, string>, periodo: string): Promise<CasoLido[] | null> {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('casos', { p_painel: painel, p_codigo: codigo, p_recorte: recorte, p_periodo: { periodo }, p_limite: MAXIMO_DE_CASOS })
  if (error?.code === AUSENTE_NO_BANCO) return null
  if (error) throw falhaDoBanco('casos do número', error.code)
  return data.map((l) => ({
    quando: l.quando,
    aberto: l.aberto,
    pessoa: (l.pessoa as string | null) ?? null,
    cliente: (l.cliente as string | null) ?? null,
    tipo: (l.tipo as string | null) ?? null,
    valor: (l.valor as number | null) ?? null,
    unidade: (l.unidade as string | null) ?? null,
    referenciaAbrir: (l.referencia_abrir as string | null) ?? null,
    fonte: l.fonte,
    geradoEm: l.gerado_em,
    total: l.total,
  }))
}

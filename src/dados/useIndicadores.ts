import { useCallback } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type Leitura, type SituacaoDaLeitura } from './leituraDoMotor'
import type { EstadoDaFonte } from './useSaudeFontes'
import { OUTROS_FILTROS, PERIODO_DO_MOTOR, type Recorte } from './useRecorte'

/** Estado de um número, como o banco devolve. Só `com_dado` e `historico_em_formacao` têm valor. */
export type EstadoDoNumero = 'com_dado' | 'historico_em_formacao' | 'sem_dado' | 'aguardando_implantacao' | 'sem_permissao'

const ESTADOS: readonly string[] = ['com_dado', 'historico_em_formacao', 'sem_dado', 'aguardando_implantacao', 'sem_permissao']

/** Comparação com o período anterior, calculada pelo banco. Só `comparado` tem variação. */
export interface ComparacaoDoBanco {
  estado: 'comparado' | 'historico_em_formacao' | 'sem_dado' | 'sem_dado_anterior'
  variacaoPct: number | null
  direcao: 'melhor' | 'pior' | 'igual' | 'sem_direcao' | null
}

/** Meta cadastrada pelo dono, calculada pelo banco. Sem meta cadastrada: `sem_meta`. */
export interface MetaDoBanco {
  estado: 'com_meta' | 'sem_meta' | 'sem_dado'
  alvo: number | null
  percentualDaMeta: number | null
}

/** Uma linha de `api.indicadores` ou `api.entrada`. */
export interface NumeroDoPainel {
  codigo: string
  nome: string
  familia: string | null
  naEntrada: boolean
  unidade: string | null
  sentido: 'maior_melhor' | 'menor_melhor' | 'neutro' | null
  /** `null` sempre que o estado não é de valor: ausência nunca vira zero. */
  valor: number | null
  nAmostra: number | null
  periodoTipo: string | null
  comparacao: ComparacaoDoBanco | null
  meta: MetaDoBanco | null
  estado: EstadoDoNumero
  /** Para o `SeloOrigem`: o sistema de onde veio e quando. */
  fonte: string
  geradoEm: string
  referenciaAbrir: string | null
  /** Estado da fonte e até quando o número vale. Ausentes no banco que ainda não as devolve. */
  fonteEstado?: EstadoDaFonte | null
  validoAte?: string | null
}

type Linha = {
  codigo: string
  nome: string
  familia: string | null
  na_entrada: boolean
  unidade: string | null
  sentido: string | null
  valor: number | null
  n_amostra: number | null
  periodo_tipo: string | null
  comparacao: unknown
  meta: unknown
  estado: string
  fonte: string
  gerado_em: string
  referencia_abrir: string | null
  fonte_estado?: string | null
  valido_ate?: string | null
}

const objeto = (valor: unknown): Record<string, unknown> | null =>
  valor !== null && typeof valor === 'object' && !Array.isArray(valor) ? (valor as Record<string, unknown>) : null
const numero = (valor: unknown): number | null => (typeof valor === 'number' && Number.isFinite(valor) ? valor : null)

function comparacaoDe(valor: unknown): ComparacaoDoBanco | null {
  const c = objeto(valor)
  if (!c || typeof c.estado !== 'string') return null
  const direcao = c.direcao
  return {
    estado: c.estado as ComparacaoDoBanco['estado'],
    variacaoPct: numero(c.variacao_pct),
    direcao: direcao === 'melhor' || direcao === 'pior' || direcao === 'igual' || direcao === 'sem_direcao' ? direcao : null,
  }
}

function metaDe(valor: unknown): MetaDoBanco | null {
  const m = objeto(valor)
  if (!m || typeof m.estado !== 'string') return null
  return { estado: m.estado as MetaDoBanco['estado'], alvo: numero(m.meta), percentualDaMeta: numero(m.percentual_da_meta) }
}

/** Converte as linhas do banco. Linha com estado desconhecido é descartada; valor só existe em estado de valor. */
export function numerosDe(linhas: readonly Linha[]): NumeroDoPainel[] {
  return linhas.flatMap((l) => {
    // "restrito" é como o resumo do motor diz "sem permissão".
    const informado = l.estado === 'restrito' ? 'sem_permissao' : l.estado
    if (!ESTADOS.includes(informado)) return []
    const estado = informado as EstadoDoNumero
    const temValor = (estado === 'com_dado' || estado === 'historico_em_formacao') && l.valor !== null
    return [
      {
        codigo: l.codigo,
        nome: l.nome,
        familia: l.familia,
        naEntrada: l.na_entrada,
        unidade: l.unidade,
        sentido: l.sentido === 'maior_melhor' || l.sentido === 'menor_melhor' || l.sentido === 'neutro' ? l.sentido : null,
        valor: temValor ? l.valor : null,
        nAmostra: l.n_amostra,
        periodoTipo: l.periodo_tipo,
        comparacao: comparacaoDe(l.comparacao),
        meta: metaDe(l.meta),
        estado: temValor || (estado !== 'com_dado' && estado !== 'historico_em_formacao') ? estado : 'sem_dado',
        fonte: l.fonte,
        geradoEm: l.gerado_em,
        referenciaAbrir: l.referencia_abrir,
        ...(l.fonte_estado !== undefined && { fonteEstado: l.fonte_estado as EstadoDaFonte | null }),
        ...(l.valido_ate !== undefined && { validoAte: l.valido_ate }),
      },
    ]
  })
}

/** Situação do conjunto: basta um número com valor para o painel estar `pronto`. */
export function situacaoDosNumeros(numeros: readonly NumeroDoPainel[]): SituacaoDaLeitura {
  if (numeros.length === 0) return 'sem_dado'
  if (numeros.some((n) => n.estado === 'com_dado')) return 'pronto'
  if (numeros.some((n) => n.estado === 'historico_em_formacao')) return 'historico_em_formacao'
  if (numeros.every((n) => n.estado === 'sem_permissao')) return 'sem_permissao'
  return numeros.some((n) => n.estado === 'sem_dado') ? 'sem_dado' : 'aguardando_implantacao'
}

/** O que se filtra numa leitura. */
export type FiltrosDaLeitura = Pick<Recorte, 'empresa' | 'setor' | 'pessoa' | 'filtros'>

/** O recorte como `api.indicadores` e `api.entrada` recebem. Sem filtro, a chave não vai. */
export function recorteParaOBanco(recorte: FiltrosDaLeitura): Record<string, string> {
  const enviar: Record<string, string> = { empresa: recorte.empresa }
  if (recorte.setor) enviar.setor = recorte.setor
  if (recorte.pessoa) enviar.pessoa = recorte.pessoa
  for (const filtro of OUTROS_FILTROS) {
    const valor = recorte.filtros?.[filtro]
    if (valor) enviar[filtro] = valor
  }
  return enviar
}

/** O que o banco anterior aos filtros (sem a migration 20261227) já casa. Chave fora daqui ele ignora. */
const CHAVES_DO_BANCO_ANTERIOR = ['empresa', 'unidade', 'setor', 'pessoa', 'cliente', 'ramo', 'produto']
/** Períodos que o banco anterior recusa com 22023. */
const PERIODOS_NOVOS = ['mes_anterior', 'este_trimestre', 'este_ano']

/** Função ou assinatura que o banco ainda não tem. */
export const AUSENTE_NO_BANCO = 'PGRST202'

/** Lê `api.indicadores(n, recorte, período)`. */
export async function lerIndicadores(painel: number, recorte: FiltrosDaLeitura, periodo: string): Promise<NumeroDoPainel[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const enviar = recorteParaOBanco(recorte)
  // O banco anterior devolveria o total no lugar do filtrado: com filtro que ele ignora, confere antes.
  if (Object.keys(enviar).some((chave) => !CHAVES_DO_BANCO_ANTERIOR.includes(chave))) {
    const sonda = await supabase.rpc('dimensoes', { p_painel: painel })
    if (sonda.error?.code === AUSENTE_NO_BANCO) return []
    if (sonda.error) throw falhaDoBanco('leitura dos indicadores', sonda.error.code)
  }
  const { data, error } = await supabase.rpc('indicadores', { p_painel: painel, p_recorte: enviar, p_periodo: { periodo } })
  // Período que este banco ainda não calcula: sem número, não é falha.
  if (error?.code === '22023' && PERIODOS_NOVOS.includes(periodo)) return []
  if (error) throw falhaDoBanco('leitura dos indicadores', error.code)
  return numerosDe(data)
}

const VAZIO: NumeroDoPainel[] = []

/**
 * Como ler um painel com recorte: a chave muda quando muda o que se lê, e o que vai ao banco é só o
 * que está nela (recorte novo com o mesmo conteúdo não relê).
 */
export function useLeituraDeNumeros(
  painel: number,
  podeVer: boolean,
  recorte: FiltrosDaLeitura & Pick<Recorte, 'periodo'>,
  ler: (painel: number, recorte: FiltrosDaLeitura, periodo: string) => Promise<NumeroDoPainel[]>,
  intervaloMs?: number,
): Leitura<NumeroDoPainel[]> & { recarregar: () => void } {
  const chave = JSON.stringify([painel, PERIODO_DO_MOTOR[recorte.periodo] ?? recorte.periodo, recorteParaOBanco(recorte)])
  const buscar = useCallback(() => {
    const [n, periodo, { empresa = 'todas', setor = null, pessoa = null, ...filtros }] = JSON.parse(chave) as [number, string, Record<string, string>]
    return ler(n, { empresa, setor, pessoa, filtros }, periodo)
  }, [ler, chave])
  return useLeitura({ podeVer, chave, vazio: VAZIO, ler: buscar, classificar: situacaoDosNumeros, intervaloMs })
}

/** Indicadores do painel no recorte e período da tela, relidos a cada 60 s. */
export function useIndicadores(
  painel: number,
  podeVer: boolean,
  recorte: FiltrosDaLeitura & Pick<Recorte, 'periodo'>,
  ler: typeof lerIndicadores = lerIndicadores,
  intervaloMs?: number,
): Leitura<NumeroDoPainel[]> & { recarregar: () => void } {
  return useLeituraDeNumeros(painel, podeVer, recorte, ler, intervaloMs)
}

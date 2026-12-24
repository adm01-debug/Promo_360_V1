import { useCallback } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type Leitura, type SituacaoDaLeitura } from './leituraDoMotor'
import type { Recorte } from './useRecorte'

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
}

/** Períodos que o motor calcula hoje, pelo id do seletor da tela. Os demais: aguardando implantação. */
export const PERIODO_DO_MOTOR: Readonly<Record<string, string>> = { 'este-mes': 'este_mes' }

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
    if (!ESTADOS.includes(l.estado)) return []
    const estado = l.estado as EstadoDoNumero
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

/** Lê `api.indicadores(n, recorte, período)`. */
export async function lerIndicadores(painel: number, recorte: Pick<Recorte, 'empresa' | 'setor' | 'pessoa'>, periodo: string): Promise<NumeroDoPainel[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('indicadores', {
    p_painel: painel,
    p_recorte: { empresa: recorte.empresa, ...(recorte.setor ? { setor: recorte.setor } : {}), ...(recorte.pessoa ? { pessoa: recorte.pessoa } : {}) },
    p_periodo: { periodo },
  })
  if (error) throw falhaDoBanco('leitura dos indicadores', error.code)
  return numerosDe(data)
}

const VAZIO: NumeroDoPainel[] = []

/**
 * Indicadores do painel no recorte e período da tela, relidos a cada 60 s. Período que o motor
 * ainda não calcula não é consultado: a situação é "aguardando implantação".
 */
export function useIndicadores(
  painel: number,
  podeVer: boolean,
  recorte: Pick<Recorte, 'empresa' | 'periodo' | 'setor' | 'pessoa'>,
  ler: typeof lerIndicadores = lerIndicadores,
  intervaloMs?: number,
): Leitura<NumeroDoPainel[]> & { recarregar: () => void } {
  const periodo = PERIODO_DO_MOTOR[recorte.periodo]
  const { empresa, setor, pessoa } = recorte
  const buscar = useCallback(
    () => (periodo ? ler(painel, { empresa, setor, pessoa }, periodo) : Promise.resolve(VAZIO)),
    [ler, painel, empresa, setor, pessoa, periodo],
  )
  const leitura = useLeitura({
    podeVer,
    chave: `${painel}|${empresa}|${setor ?? ''}|${pessoa ?? ''}|${recorte.periodo}`,
    vazio: VAZIO,
    ler: buscar,
    classificar: situacaoDosNumeros,
    intervaloMs,
  })
  if (podeVer && !periodo && leitura.situacao !== 'carregando') return { ...leitura, situacao: 'aguardando_implantacao' }
  return leitura
}

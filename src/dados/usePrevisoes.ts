// O livro de previsões do Fator X, espelhado no banco: as previsões de um painel e o quanto cada uma acertou.
import { useCallback } from 'react'
import type { SeloDePrevisao } from '../design/textosDeEstado'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type SituacaoDaLeitura } from './leituraDoMotor'
import { AUSENTE_NO_BANCO } from './useIndicadores'
import { TODAS_AS_EMPRESAS } from './useRecorte'

/** O livro ganha uma linha por dia: reler a cada cinco minutos basta. */
const INTERVALO_DAS_PREVISOES_MS = 5 * 60_000

type SituacaoDaPrevisao = 'pronto' | 'sem_dado' | 'aguardando_implantacao' | 'historico_em_formacao'

export interface PrevisaoLida {
  codigo: string
  nome: string
  pergunta: string
  dono: string
  dadoMinimo: string
  situacao: SituacaoDaPrevisao
  /** Daqui para baixo, como o Fator X publicou; tudo nulo enquanto não há leitura. */
  horizonte: string | null
  cenario: string | null
  alvoFim: string | null
  valor: number | null
  unidade: string | null
  faixa: { minimo: number; maximo: number; texto?: string } | null
  fato: number | null
  estimado: number | null
  meta: number | null
  selo: SeloDePrevisao | null
  metodo: string | null
  mesesQueFaltam: number | null
  explicacaoRef: string | null
  dataPrevisao: string | null
  valorAnterior: number | null
  erroPct: number | null
  medicoes: number | null
  piorQueSimples: boolean
  geradoEm: string | null
}

export interface ConfiancaLida {
  codigo: string
  nome: string
  dono: string
  dadoMinimo: string
  diaCompromisso: string
  situacao: SituacaoDaPrevisao
  horizonte: string | null
  degrau: string | null
  medicoes: number | null
  erroPct: number | null
  viesPct: number | null
  faixaDentro: number | null
  faixaTotal: number | null
  ganhoSobreSimples: number | null
  piorQueSimples: boolean
  mudanca7dPct: number | null
  faltaParaSubir: string | null
}

/** `null`: o banco ainda não tem o livro. */
export async function lerPrevisoes(painel: number, empresa: string): Promise<PrevisaoLida[] | null> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('previsoes', { p_painel: painel, ...(empresa === TODAS_AS_EMPRESAS ? {} : { p_empresa: empresa }) })
  if (error?.code === AUSENTE_NO_BANCO) return null
  if (error) throw falhaDoBanco('leitura das previsões', error.code)
  return data.map((l) => ({
    codigo: l.codigo,
    nome: l.nome,
    pergunta: l.pergunta,
    dono: l.dono,
    dadoMinimo: l.dado_minimo,
    situacao: l.situacao as SituacaoDaPrevisao,
    horizonte: l.horizonte,
    cenario: l.cenario,
    alvoFim: l.alvo_fim,
    valor: l.valor,
    unidade: l.unidade,
    faixa: (l.faixa_min as number | null) === null ? null : { minimo: l.faixa_min, maximo: l.faixa_max, texto: (l.faixa_texto as string | null) ?? undefined },
    fato: l.fato,
    estimado: l.estimado,
    meta: l.meta,
    selo: l.selo as SeloDePrevisao | null,
    metodo: l.metodo,
    mesesQueFaltam: l.meses_que_faltam,
    explicacaoRef: l.explicacao_ref,
    dataPrevisao: l.data_previsao,
    valorAnterior: l.valor_anterior,
    erroPct: l.erro_pct,
    medicoes: l.medicoes,
    piorQueSimples: (l.pior_que_simples as boolean | null) ?? false,
    geradoEm: l.gerado_em,
  }))
}

export async function lerConfianca(): Promise<ConfiancaLida[] | null> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('previsao_confianca')
  if (error?.code === AUSENTE_NO_BANCO) return null
  if (error) throw falhaDoBanco('leitura do acerto das previsões', error.code)
  return data.map((l) => ({
    codigo: l.codigo,
    nome: l.nome,
    dono: l.dono,
    dadoMinimo: l.dado_minimo,
    diaCompromisso: l.dia_compromisso,
    situacao: l.situacao as SituacaoDaPrevisao,
    horizonte: l.horizonte,
    degrau: l.degrau,
    medicoes: l.medicoes,
    erroPct: l.erro_pct,
    viesPct: l.vies_pct,
    faixaDentro: l.faixa_dentro,
    faixaTotal: l.faixa_total,
    ganhoSobreSimples: l.ganho_sobre_simples,
    piorQueSimples: (l.pior_que_simples as boolean | null) ?? false,
    mudanca7dPct: l.mudanca_7d_pct,
    faltaParaSubir: l.falta_para_subir,
  }))
}

/** Cada previsão diz o próprio estado; aqui só se separa "veio" de "o banco não tem" e "a pessoa não vê nenhuma". */
const situacaoDaLista = (lista: readonly unknown[] | null): SituacaoDaLeitura =>
  lista === null ? 'aguardando_implantacao' : lista.length === 0 ? 'sem_dado' : 'pronto'

export function usePrevisoes(painel: number, empresa: string, ativo: boolean, ler: typeof lerPrevisoes = lerPrevisoes) {
  const buscar = useCallback(() => ler(painel, empresa), [ler, painel, empresa])
  return useLeitura<PrevisaoLida[] | null>({
    podeVer: ativo,
    chave: `${painel}|${empresa}`,
    vazio: null,
    ler: buscar,
    classificar: situacaoDaLista,
    intervaloMs: INTERVALO_DAS_PREVISOES_MS,
  })
}

export function useConfianca(ler: typeof lerConfianca = lerConfianca) {
  return useLeitura<ConfiancaLida[] | null>({ podeVer: true, chave: 'confianca', vazio: null, ler, classificar: situacaoDaLista, intervaloMs: INTERVALO_DAS_PREVISOES_MS })
}

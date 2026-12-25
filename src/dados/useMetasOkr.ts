import { useCallback } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type Leitura } from './leituraDoMotor'
import { AUSENTE_NO_BANCO } from './useIndicadores'

/** Meta já escrita de um resultado-chave (`api.okr_metas`). Sem linha, a meta está em branco. */
export interface MetaDoOkr {
  trecho: string
  meta: number
  unidade: string
  sentido: 'maior_melhor' | 'menor_melhor'
  /** Indicador que o texto do resultado-chave nomeia; `null` quando nenhum. */
  indicadorCodigo: string | null
}

export async function lerMetasDoOkr(painel: number): Promise<MetaDoOkr[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('okr_metas', { p_painel: painel })
  // Banco sem a migration: os OKRs aparecem só com o texto da ficha.
  if (error?.code === AUSENTE_NO_BANCO) return []
  if (error) throw falhaDoBanco('leitura das metas dos OKRs', error.code)
  return (data ?? []).map((l) => ({
    trecho: l.trecho,
    meta: Number(l.meta),
    unidade: l.unidade,
    sentido: l.sentido === 'menor_melhor' ? 'menor_melhor' : 'maior_melhor',
    indicadorCodigo: l.indicador_codigo,
  }))
}

const SEM_METAS: MetaDoOkr[] = []

export function useMetasOkr(painel: number, podeVer: boolean, ler: typeof lerMetasDoOkr = lerMetasDoOkr): Leitura<MetaDoOkr[]> & { recarregar: () => void } {
  const buscar = useCallback(() => ler(painel), [painel, ler])
  return useLeitura({
    podeVer,
    chave: `okr:${painel}`,
    vazio: SEM_METAS,
    ler: buscar,
    classificar: (metas) => (metas.length ? 'pronto' : 'sem_dado'),
  })
}

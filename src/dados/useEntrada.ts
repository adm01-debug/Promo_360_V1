import { useCallback } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type Leitura } from './leituraDoMotor'
import { numerosDe, situacaoDosNumeros, type NumeroDoPainel } from './useIndicadores'

/** Lê `api.entrada(n)`: os números de entrada do painel, consolidados, no período padrão. */
export async function lerEntrada(painel: number): Promise<NumeroDoPainel[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('entrada', { p_painel: painel })
  if (error) throw falhaDoBanco('leitura dos números de entrada', error.code)
  return numerosDe(data)
}

const VAZIO: NumeroDoPainel[] = []

/** Números de entrada do painel, relidos a cada 60 s. */
export function useEntrada(
  painel: number,
  podeVer: boolean,
  ler: typeof lerEntrada = lerEntrada,
  intervaloMs?: number,
): Leitura<NumeroDoPainel[]> & { recarregar: () => void } {
  const buscar = useCallback(() => ler(painel), [ler, painel])
  return useLeitura({ podeVer, chave: String(painel), vazio: VAZIO, ler: buscar, classificar: situacaoDosNumeros, intervaloMs })
}

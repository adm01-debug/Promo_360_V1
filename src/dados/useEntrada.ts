import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, type Leitura } from './leituraDoMotor'
import { numerosDe, recorteParaOBanco, useLeituraDeNumeros, type FiltrosDaLeitura, type NumeroDoPainel } from './useIndicadores'
import type { Recorte } from './useRecorte'

/** Lê `api.entrada(n, recorte, período)`: os números de entrada do painel. */
export async function lerEntrada(painel: number, recorte: FiltrosDaLeitura, periodo: string): Promise<NumeroDoPainel[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('entrada', { p_painel: painel, p_recorte: recorteParaOBanco(recorte), p_periodo: { periodo } })
  if (error) throw falhaDoBanco('leitura dos números de entrada', error.code)
  return numerosDe(data)
}

/** Números de entrada do painel no recorte e período da tela, relidos a cada 60 s. */
export function useEntrada(
  painel: number,
  podeVer: boolean,
  recorte: FiltrosDaLeitura & Pick<Recorte, 'periodo'>,
  ler: typeof lerEntrada = lerEntrada,
  intervaloMs?: number,
): Leitura<NumeroDoPainel[]> & { recarregar: () => void } {
  return useLeituraDeNumeros(painel, podeVer, recorte, ler, intervaloMs)
}

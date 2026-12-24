import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, type Leitura } from './leituraDoMotor'
import { AUSENTE_NO_BANCO, numerosDe, recorteParaOBanco, useLeituraDeNumeros, type FiltrosDaLeitura, type NumeroDoPainel } from './useIndicadores'
import type { Recorte } from './useRecorte'

/** Lê `api.entrada(n, recorte, período)`: os números de entrada do painel. */
export async function lerEntrada(painel: number, recorte: FiltrosDaLeitura, periodo: string): Promise<NumeroDoPainel[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const enviar = recorteParaOBanco(recorte)
  let { data, error } = await supabase.rpc('entrada', { p_painel: painel, p_recorte: enviar, p_periodo: { periodo } })
  if (error?.code === AUSENTE_NO_BANCO) {
    // Banco anterior: só tem o consolidado deste mês. Com outro recorte ou período, nenhum número.
    if (periodo !== 'este_mes' || Object.keys(enviar).length > 1 || enviar.empresa !== 'todas') return []
    ;({ data, error } = await supabase.rpc('entrada', { p_painel: painel }))
  }
  if (error) throw falhaDoBanco('leitura dos números de entrada', error.code)
  return numerosDe(data ?? [])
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

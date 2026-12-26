import { useEffect, useState } from 'react'
import { supabase } from '../dados/cliente'

/** `null`: o dono ainda não definiu. `'falha'`: não deu para ler, e isso não é a mesma coisa. */
export type CaixaMinimo = number | null | 'falha'

export async function lerCaixaMinimo(): Promise<CaixaMinimo> {
  if (!supabase) return 'falha'
  const { data, error } = await supabase.from('parametros').select('valor').eq('chave', 'caixa.minimo').maybeSingle()
  if (error) return 'falha'
  return typeof data?.valor === 'number' ? data.valor : null
}

export function useCaixaMinimo(ativo: boolean, ler: () => Promise<CaixaMinimo>): CaixaMinimo {
  const [minimo, setMinimo] = useState<CaixaMinimo>(null)
  useEffect(() => {
    if (!ativo) return
    let vivo = true
    ler().then(
      (v) => vivo && setMinimo(v),
      () => vivo && setMinimo('falha'),
    )
    return () => {
      vivo = false
    }
  }, [ativo, ler])
  return minimo
}

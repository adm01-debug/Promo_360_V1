import { useCallback, useEffect } from 'react'
import { aoSinalCritico } from './canalCritico'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, lerSituacaoDoMotor, useLeitura, type Leitura, type SituacaoDaLeitura, type SituacaoDoMotor } from './leituraDoMotor'

/** Um item de `api.atencao()`: um por causa. */
export interface ItemPrecisaDeAtencao {
  id: number
  posicao: number
  titulo: string
  painel: number
  quantidade: number
  desde: string
  gravidade: 'critico' | 'resumo'
  vistoEm: string | null
  referenciaAbrir: string | null
  /** Sistema de onde o item veio. */
  fonte?: string | null
}

export interface ListaDeAtencao {
  itens: ItemPrecisaDeAtencao[]
  /** Quantos itens ficaram fora da lista ("mais N"). */
  mais: number
  motor: SituacaoDoMotor | null
}

/** Lê `api.atencao()` e a situação do motor. */
export async function lerAtencao(): Promise<ListaDeAtencao> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const [resposta, motor] = await Promise.all([supabase.rpc('atencao'), lerSituacaoDoMotor()])
  if (resposta.error) throw falhaDoBanco('leitura da lista de atenção', resposta.error.code)
  return {
    motor,
    mais: resposta.data[0]?.mais ?? 0,
    itens: resposta.data.flatMap((l) =>
      l.gravidade === 'critico' || l.gravidade === 'resumo'
        ? [
            {
              id: l.id,
              posicao: l.posicao,
              titulo: l.titulo,
              painel: l.painel,
              quantidade: l.quantidade,
              desde: l.desde,
              gravidade: l.gravidade,
              vistoEm: l.visto_em,
              referenciaAbrir: l.referencia_abrir,
              fonte: l.fonte,
            },
          ]
        : [],
    ),
  }
}

/** Marca um item como visto. O item continua na lista até a condição cessar. */
export async function marcarAtencaoVista(item: number): Promise<void> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { error } = await supabase.rpc('marcar_atencao_vista', { p_item: item })
  if (error) throw falhaDoBanco('marcar o item como visto', error.code)
}

/** Lista vazia só é "nada pede atenção" (`pronto`) quando o motor avaliou e há regra que avisa. */
export function situacaoDaAtencao(dados: ListaDeAtencao): SituacaoDaLeitura {
  if (dados.itens.length > 0) return 'pronto'
  if (!dados.motor || dados.motor.fontesLigadas === 0) return 'aguardando_implantacao'
  if (!dados.motor.avaliadoEm) return 'sem_dado'
  return dados.motor.regrasLiberadas === 0 ? 'historico_em_formacao' : 'pronto'
}

const VAZIO: ListaDeAtencao = { itens: [], mais: 0, motor: null }

/** "Precisa da sua atenção" (Visão geral), relida a cada 60 s e a cada sinal do canal crítico. */
export function useAtencao(
  podeVer: boolean,
  ler: typeof lerAtencao = lerAtencao,
  intervaloMs?: number,
  escutar: typeof aoSinalCritico = aoSinalCritico,
): Leitura<ListaDeAtencao> & { recarregar: () => void } {
  const buscar = useCallback(() => ler(), [ler])
  const leitura = useLeitura({ podeVer, chave: 'atencao', vazio: VAZIO, ler: buscar, classificar: situacaoDaAtencao, intervaloMs })
  const { recarregar } = leitura
  useEffect(() => {
    if (!podeVer) return
    return escutar(() => recarregar())
  }, [podeVer, recarregar, escutar])
  return leitura
}

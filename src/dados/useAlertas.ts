import { useCallback, useEffect } from 'react'
import { aoSinalCritico } from './canalCritico'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, lerSituacaoDoMotor, useLeitura, type Leitura, type SituacaoDaLeitura, type SituacaoDoMotor } from './leituraDoMotor'

/** Uma linha de `api.alertas(n)`. Não traz nome de pessoa; o suprimido não vem. */
export interface AlertaAberto {
  id: number
  regra: string
  nome: string
  gravidade: 'critico' | 'resumo'
  /** Em fase de silêncio: aparece só no painel, não avisa ninguém (Q67). */
  emSilencio: boolean
  nivel: string
  setor: string | null
  abertaEm: string
  olhadoEm: string | null
  valorObservado: number | null
  limiteUsado: number | null
  segundoSinal: string | null
  desfecho: string | null
  fonte: string
  atualizadaEm: string
  referenciaAbrir: string | null
}

export interface AlertasDoPainel {
  alertas: AlertaAberto[]
  motor: SituacaoDoMotor | null
}

/** Lê `api.alertas(n)` e a situação do motor. */
export async function lerAlertas(painel: number): Promise<AlertasDoPainel> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const [resposta, motor] = await Promise.all([supabase.rpc('alertas', { p_painel: painel }), lerSituacaoDoMotor()])
  if (resposta.error) throw falhaDoBanco('leitura dos alertas', resposta.error.code)
  return {
    motor,
    alertas: resposta.data.flatMap((l) =>
      l.gravidade === 'critico' || l.gravidade === 'resumo'
        ? [
            {
              id: l.id,
              regra: l.regra,
              nome: l.nome,
              gravidade: l.gravidade,
              emSilencio: l.em_silencio,
              nivel: l.nivel,
              setor: l.setor,
              abertaEm: l.aberta_em,
              olhadoEm: l.olhado_em,
              valorObservado: l.valor_observado,
              limiteUsado: l.limite_usado,
              segundoSinal: l.segundo_sinal_estado,
              desfecho: l.desfecho,
              fonte: l.fonte,
              atualizadaEm: l.atualizada_em,
              referenciaAbrir: l.referencia_abrir,
            },
          ]
        : [],
    ),
  }
}

/**
 * Lista vazia não é "tudo certo": sem fonte ligada é "aguardando implantação"; sem nenhuma
 * avaliação é "sem dado"; só com regra em silêncio é "histórico em formação" (o painel ainda mede o acerto).
 */
export function situacaoDosAlertas(dados: AlertasDoPainel): SituacaoDaLeitura {
  if (dados.alertas.some((a) => !a.emSilencio)) return 'pronto'
  if (!dados.motor || dados.motor.fontesLigadas === 0) return 'aguardando_implantacao'
  if (!dados.motor.avaliadoEm) return 'sem_dado'
  if (dados.alertas.length > 0 || dados.motor.regrasLiberadas === 0) return 'historico_em_formacao'
  return 'pronto'
}

const VAZIO: AlertasDoPainel = { alertas: [], motor: null }

/** Alertas abertos do painel, relidos a cada 60 s e a cada sinal do canal crítico. */
export function useAlertas(
  painel: number,
  podeVer: boolean,
  ler: typeof lerAlertas = lerAlertas,
  intervaloMs?: number,
  escutar: typeof aoSinalCritico = aoSinalCritico,
): Leitura<AlertasDoPainel> & { recarregar: () => void } {
  const buscar = useCallback(() => ler(painel), [ler, painel])
  const leitura = useLeitura({ podeVer, chave: String(painel), vazio: VAZIO, ler: buscar, classificar: situacaoDosAlertas, intervaloMs })
  const { recarregar } = leitura
  useEffect(() => {
    if (!podeVer) return
    return escutar((painelDoSinal) => {
      if (painelDoSinal === null || painelDoSinal === painel) recarregar()
    })
  }, [podeVer, painel, recarregar, escutar])
  return leitura
}

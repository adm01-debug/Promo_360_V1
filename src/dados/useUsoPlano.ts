import { useCallback } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, useLeitura, type Leitura, type SituacaoDaLeitura } from './leituraDoMotor'

/** O uso do plano gratuito, como `api.uso_plano()` devolve: espaço guardado e chamadas feitas no mês. */
export interface UsoDoPlano {
  espacoUsadoBytes: number | null
  espacoLimiteBytes: number | null
  chamadasFeitas: number | null
  chamadasLimite: number | null
  /** Quando a medição foi feita, para o selo de origem. */
  medidoEm: string | null
  mes: string | null
}

/** A linha como `api.uso_plano()` devolve, antes de virar `UsoDoPlano` (etapa 201). */
interface LinhaDoUso {
  espaco_usado_bytes?: number | null
  espaco_limite_bytes?: number | null
  chamadas_feitas?: number | null
  chamadas_limite?: number | null
  medido_em?: string | null
  mes?: string | null
}

/** O que o banco manda faltar (`PGRST202`) é "ainda não implantado", não erro (etapa 201). */
const AUSENTE_NO_BANCO = 'PGRST202'

export async function lerUsoDoPlano(): Promise<UsoDoPlano | null> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  // A funcao nasce na etapa 201; enquanto nao existir, os tipos gerados nao a conhecem.
  const resposta = await supabase.rpc('uso_plano' as never)
  if (resposta.error) {
    if (resposta.error.code === AUSENTE_NO_BANCO) return null
    throw falhaDoBanco('leitura do uso do plano', resposta.error.code)
  }
  const bruto: unknown = Array.isArray(resposta.data) ? resposta.data[0] : resposta.data
  const l = (bruto ?? null) as LinhaDoUso | null
  if (l === null) return null
  return {
    espacoUsadoBytes: l.espaco_usado_bytes ?? null,
    espacoLimiteBytes: l.espaco_limite_bytes ?? null,
    chamadasFeitas: l.chamadas_feitas ?? null,
    chamadasLimite: l.chamadas_limite ?? null,
    medidoEm: l.medido_em ?? null,
    mes: l.mes ?? null,
  }
}

/** Sem a função no banco é "aguardando implantação"; com ela, mas sem medição, é "sem dado". */
export function situacaoDoUsoDoPlano(dados: UsoDoPlano | null): SituacaoDaLeitura {
  if (dados === null) return 'aguardando_implantacao'
  if (dados.espacoUsadoBytes === null && dados.chamadasFeitas === null) return 'sem_dado'
  return 'pronto'
}

/** O uso do plano gratuito (etapa 202): relido a cada 60 s enquanto o painel estiver aberto. */
export function useUsoPlano(podeVer: boolean, ler: typeof lerUsoDoPlano = lerUsoDoPlano): Leitura<UsoDoPlano | null> {
  const buscar = useCallback(() => ler(), [ler])
  return useLeitura({ podeVer, chave: 'uso-plano', vazio: null, ler: buscar, classificar: situacaoDoUsoDoPlano })
}

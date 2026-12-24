import { useCallback } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura, lerSituacaoDoMotor, useLeitura, type Leitura, type SituacaoDaLeitura, type SituacaoDoMotor } from './leituraDoMotor'

export type CorDaArea = 'verde' | 'amarelo' | 'vermelho' | 'cinza'

const CORES: readonly string[] = ['verde', 'amarelo', 'vermelho', 'cinza']

/** Uma linha de `api.semaforo()`: a cor de uma área, com o motivo e desde quando. */
export interface CorDoPainel {
  painel: number
  empresa: string
  cor: CorDaArea
  motivo: string
  numeroChave: string
  valor: number | null
  meta: number | null
  desde: string
  fonte: string
  atualizadoEm: string
}

export interface SemaforoDasAreas {
  cores: CorDoPainel[]
  motor: SituacaoDoMotor | null
}

/** Lê `api.semaforo()` e a situação do motor. */
export async function lerSemaforo(): Promise<SemaforoDasAreas> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const [resposta, motor] = await Promise.all([supabase.rpc('semaforo'), lerSituacaoDoMotor()])
  if (resposta.error) throw falhaDoBanco('leitura do semáforo', resposta.error.code)
  return {
    motor,
    cores: resposta.data.flatMap((l) =>
      CORES.includes(l.cor)
        ? [
            {
              painel: l.painel,
              empresa: l.empresa,
              cor: l.cor as CorDaArea,
              motivo: l.motivo,
              numeroChave: l.numero_chave,
              valor: l.valor,
              meta: l.meta,
              desde: l.desde,
              fonte: l.fonte,
              atualizadoEm: l.atualizado_em,
            },
          ]
        : [],
    ),
  }
}

/** Cinza não é saúde: só há semáforo `pronto` quando alguma área tem cor de verdade. */
export function situacaoDoSemaforo(dados: SemaforoDasAreas): SituacaoDaLeitura {
  if (dados.cores.some((c) => c.cor !== 'cinza')) return 'pronto'
  if (!dados.motor || dados.motor.fontesLigadas === 0) return 'aguardando_implantacao'
  if (dados.cores.some((c) => /hist[óo]rico em forma[çc][ãa]o/i.test(c.motivo))) return 'historico_em_formacao'
  return 'sem_dado'
}

/** A cor de um painel na empresa escolhida. Sem linha: `undefined` (cinza, "sem dado"), nunca a do consolidado. */
export function corDoPainel(cores: readonly CorDoPainel[], painel: number, empresa = 'todas'): CorDoPainel | undefined {
  return cores.find((c) => c.painel === painel && c.empresa === empresa)
}

const VAZIO: SemaforoDasAreas = { cores: [], motor: null }

/** Semáforo das áreas, relido a cada 60 s. */
export function useSemaforo(
  podeVer: boolean,
  ler: typeof lerSemaforo = lerSemaforo,
  intervaloMs?: number,
): Leitura<SemaforoDasAreas> & { recarregar: () => void } {
  const buscar = useCallback(() => ler(), [ler])
  return useLeitura({ podeVer, chave: 'semaforo', vazio: VAZIO, ler: buscar, classificar: situacaoDoSemaforo, intervaloMs })
}

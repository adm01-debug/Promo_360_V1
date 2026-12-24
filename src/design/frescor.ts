// Quando o que está na tela deixou de valer como "de agora". Silêncio não é saúde.
import { dataHora, hora } from './formato'

/**
 * Número de período ainda aberto ("agora", hoje, semana, mês, trimestre, ano). O catálogo não traz
 * frequência por indicador nem por fonte; o combinado é atualizar em até 1 minuto (Q3) e a fonte só é
 * dada como muda após 15 minutos sem sinal de vida (ficha 13; `ingestao.fonte_muda_apos_min`).
 * Vale o mesmo limite para o dado. Período encerrado (mês anterior) não envelhece.
 */
export const LIMITE_DO_DADO_EM_MINUTOS = 15

/** A rotina `avaliar-alertas` roda a cada minuto: 5 minutos são 5 rodadas perdidas, com folga para a releitura da tela (60 s). */
export const LIMITE_SEM_AVALIACAO_EM_MINUTOS = 5

export function avaliacaoParada(avaliadoEm: Date | string | null | undefined, agora: Date = new Date()): boolean {
  if (!avaliadoEm) return false
  return agora.getTime() - new Date(avaliadoEm).getTime() > LIMITE_SEM_AVALIACAO_EM_MINUTOS * 60_000
}

export const semAvaliacaoDesde = (avaliadoEm: Date | string) => `alertas sem avaliação desde ${dataHora(avaliadoEm)}`
export const naoAtualizado = (ultimaLeitura: Date) => `não atualizado · última leitura ${hora(ultimaLeitura)}`

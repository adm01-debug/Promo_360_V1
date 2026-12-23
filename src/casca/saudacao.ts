import { FUSO } from '../design/formato'

const horaEmSaoPaulo = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, hour: 'numeric', hourCycle: 'h23' })

/** Bom dia até 11h59, boa tarde até 17h59, boa noite depois — pela hora de São Paulo. */
export function saudacao(agora: Date = new Date()): string {
  const hora = Number(horaEmSaoPaulo.format(agora))
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

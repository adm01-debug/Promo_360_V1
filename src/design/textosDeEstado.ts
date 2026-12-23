// Textos dos estados sem número. Único lugar onde "sem dado" é escrito; as telas importam daqui.
import type { CorDoSemaforo } from './estado'

/** O que todo formatador e todo componente mostra quando não há valor. Nunca zero, nunca traço. */
export const SEM_DADO = 'sem dado'

export const TEXTO_DO_SEMAFORO: Record<CorDoSemaforo, string> = {
  verde: 'ok',
  amarelo: 'atenção',
  vermelho: 'crítico',
  cinza: SEM_DADO,
}

export const FONTE_NAO_LIGADA = 'fonte ainda não ligada'
export const SEM_HORA = 'sem hora de atualização'
export const DESATUALIZADO = 'desatualizado'

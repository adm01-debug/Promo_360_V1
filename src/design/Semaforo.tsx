import { Icone } from './Icone'
import { CLASSE_DO_TOM, corDoSemaforo, ICONE_DO_SEMAFORO, TOM_DO_SEMAFORO, type CorDoSemaforo } from './estado'
import { haQuantoTempo } from './formato'
import { SEM_DADO, TEXTO_DO_SEMAFORO } from './textosDeEstado'

interface Propriedades {
  /** Valor ausente ou desconhecido cai em cinza. */
  cor?: CorDoSemaforo | null
  /** Texto do estado. Sem ele, usa a palavra da cor ("ok", "atenção", "crítico"). */
  rotulo?: string
  /** Desde quando está nesta cor (quem calcula é o banco). */
  desde?: Date | string | null
  /** Só o ponto, para o trilho; o texto continua na marcação para leitor de tela e na dica. */
  compacto?: boolean
  agora?: Date
}

const PONTO: Record<CorDoSemaforo, string> = {
  verde: 'bg-ok-texto',
  amarelo: 'bg-ambar-texto',
  vermelho: 'bg-critico-texto',
  cinza: 'bg-cinza-texto',
}

export function Semaforo({ cor, rotulo, desde, compacto = false, agora }: Propriedades) {
  const efetiva = corDoSemaforo(cor)
  // Cinza é sempre SEM_DADO: o rótulo recebido não pode fazer a ausência parecer um estado.
  const texto = efetiva === 'cinza' ? SEM_DADO : (rotulo ?? TEXTO_DO_SEMAFORO[efetiva])
  const quando = efetiva !== 'cinza' && desde ? haQuantoTempo(desde, agora) : null

  if (compacto) {
    return (
      <span data-semaforo={efetiva} title={texto} className="inline-flex items-center">
        <span aria-hidden="true" className={`h-2 w-2 rounded-pilula ${PONTO[efetiva]}`} />
        <span className="sr-only">{texto}</span>
      </span>
    )
  }

  return (
    <span
      data-semaforo={efetiva}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-pilula px-2.5 py-1 text-legenda font-semibold ${CLASSE_DO_TOM[TOM_DO_SEMAFORO[efetiva]]}`}
    >
      <Icone nome={ICONE_DO_SEMAFORO[efetiva]} tamanho={16} />
      <span>{texto}</span>
      {quando && <span className="font-normal opacity-80">· {quando}</span>}
    </span>
  )
}

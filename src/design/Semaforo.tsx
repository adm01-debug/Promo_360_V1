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

const COR: Record<CorDoSemaforo, string> = {
  verde: 'text-ok-texto',
  amarelo: 'text-ambar-texto',
  vermelho: 'text-critico-texto',
  cinza: 'text-cinza-texto',
}

/** O sinal de 10 px tem forma além da cor: círculo cheio, triângulo, quadrado e círculo vazado. */
function Forma({ cor }: { cor: CorDoSemaforo }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 10 10" width="10" height="10" data-forma={cor} className={`shrink-0 ${COR[cor]}`}>
      {cor === 'verde' && <circle cx="5" cy="5" r="4" fill="currentColor" />}
      {cor === 'amarelo' && <path d="M5 0.5 9.8 9.2H0.2Z" fill="currentColor" />}
      {cor === 'vermelho' && <rect x="1" y="1" width="8" height="8" fill="currentColor" />}
      {cor === 'cinza' && <circle cx="5" cy="5" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />}
    </svg>
  )
}

export function Semaforo({ cor, rotulo, desde, compacto = false, agora }: Propriedades) {
  const efetiva = corDoSemaforo(cor)
  // Cinza é sempre SEM_DADO: o rótulo recebido não pode fazer a ausência parecer um estado.
  const texto = efetiva === 'cinza' ? SEM_DADO : (rotulo ?? TEXTO_DO_SEMAFORO[efetiva])
  const quando = efetiva !== 'cinza' && desde ? haQuantoTempo(desde, agora) : null

  if (compacto) {
    return (
      <span data-semaforo={efetiva} title={texto} className="inline-flex items-center">
        <Forma cor={efetiva} />
        <span className="sr-only">{texto}</span>
      </span>
    )
  }

  return (
    <span
      data-semaforo={efetiva}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-pilula px-3 py-1 text-legenda font-semibold ${CLASSE_DO_TOM[TOM_DO_SEMAFORO[efetiva]]}`}
    >
      <Icone nome={ICONE_DO_SEMAFORO[efetiva]} tamanho={16} />
      <span>{texto}</span>
      {quando && <span className="font-normal">· {quando}</span>}
    </span>
  )
}

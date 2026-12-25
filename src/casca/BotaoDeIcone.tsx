import type { Ref } from 'react'
import { Icone } from '../design/Icone'
import type { NomeDoIcone } from '../design/icones'

interface Propriedades {
  icone: NomeDoIcone
  rotulo: string
  aoClicar: () => void
  pressionado?: boolean
  expandido?: boolean
  controla?: string
  className?: string
  ref?: Ref<HTMLButtonElement>
}

/** Botão só de ícone do topo: 40 px, com o nome lido pelo leitor de tela e na dica. */
export function BotaoDeIcone({ icone, rotulo, aoClicar, pressionado, expandido, controla, className = '', ref }: Propriedades) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={aoClicar}
      aria-label={rotulo}
      title={rotulo}
      aria-pressed={pressionado}
      aria-expanded={expandido}
      aria-controls={controla}
      className={`botao-de-icone ${pressionado ? 'bg-destaque-suave text-destaque-texto' : ''} ${className}`.trim()}
    >
      <Icone nome={icone} tamanho={20} />
    </button>
  )
}

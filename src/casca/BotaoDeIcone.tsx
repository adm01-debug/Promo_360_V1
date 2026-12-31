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
  contagem?: number
  className?: string
  ref?: Ref<HTMLButtonElement>
}

function seloDaContagem(contagem: number | undefined): string | null {
  if (contagem === undefined || !Number.isFinite(contagem) || contagem <= 0) return null
  const inteiro = Math.trunc(contagem)
  return inteiro > 99 ? '99+' : String(inteiro)
}

/** Botão só de ícone do topo: 40 px, com o nome lido pelo leitor de tela e na dica. */
export function BotaoDeIcone({ icone, rotulo, aoClicar, pressionado, expandido, controla, contagem, className = '', ref }: Propriedades) {
  const selo = seloDaContagem(contagem)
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
      className={`botao-de-icone relative ${pressionado ? 'bg-destaque-suave text-destaque-texto' : ''} ${className}`.trim()}
    >
      <Icone nome={icone} tamanho={20} />
      {selo && (
        <span
          aria-hidden="true"
          data-contagem={selo}
          className="numero absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-pilula bg-critico-texto px-1 text-legenda font-semibold leading-none text-superficie"
        >
          {selo}
        </span>
      )}
    </button>
  )
}

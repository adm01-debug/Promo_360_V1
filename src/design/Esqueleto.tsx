import { CARREGANDO } from './textosDeEstado'

interface Propriedades {
  forma?: 'linha' | 'numero' | 'cartao'
  /** O que está carregando, para leitor de tela. */
  rotulo?: string
  className?: string
}

const FORMA = {
  linha: 'h-3 w-full rounded-pilula',
  numero: 'h-8 w-28 rounded-controle',
  cartao: 'h-32 w-full rounded-cartao',
} as const

/** Lugar reservado enquanto o dado chega. Sem movimento para quem pede movimento reduzido. */
export function Esqueleto({ forma = 'linha', rotulo = CARREGANDO, className = '' }: Propriedades) {
  return (
    <span role="status" data-esqueleto={forma} className={`block ${className}`.trim()}>
      <span aria-hidden="true" className={`block animate-pulse bg-cinza-fundo motion-reduce:animate-none ${FORMA[forma]}`} />
      <span className="sr-only">{rotulo}…</span>
    </span>
  )
}

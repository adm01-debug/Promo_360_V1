import { partesDoValor } from './formato'

/** O número grande com o prefixo e a unidade menores ao lado ("R$ 1,28 mi"). */
export function ValorComUnidade({ texto, className = '' }: { texto: string; className?: string }) {
  const { prefixo, numero, unidade } = partesDoValor(texto)
  return (
    <p className={`numero flex w-max min-w-0 max-w-full flex-wrap items-baseline gap-x-1 text-numero-grande font-semibold text-texto ${className}`.trim()}>
      {prefixo && <span className="text-subtitulo font-normal text-suave">{prefixo}</span>}
      <span data-valor>{numero}</span>
      {unidade && <span className="text-subtitulo font-normal text-suave">{unidade}</span>}
    </p>
  )
}

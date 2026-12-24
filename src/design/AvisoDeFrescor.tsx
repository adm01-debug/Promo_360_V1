import { Icone } from './Icone'

/** Uma linha em âmbar: o que está na tela não é de agora. */
export function AvisoDeFrescor({ children }: { children: string }) {
  return (
    <p data-frescor className="flex items-center gap-1.5 text-legenda font-semibold text-ambar-texto">
      <Icone nome="relogio" tamanho={16} />
      {children}
    </p>
  )
}

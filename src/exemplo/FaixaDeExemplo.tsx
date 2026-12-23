import { Icone } from '../design/Icone'
import { useEstadoDoExemplo } from './contexto'
import { AVISO_DE_EXEMPLO } from './modo'

/** Faixa fixa no pé de todas as telas enquanto o modo de exemplo está ligado. */
export function FaixaDeExemplo() {
  const { ligado } = useEstadoDoExemplo()
  if (!ligado) return null
  return (
    <>
      {/* Guarda o lugar da faixa no fim da página, para ela não cobrir o último bloco. */}
      <div aria-hidden="true" className="h-11 shrink-0" />
      <p
        role="status"
        data-faixa-de-exemplo
        className="faixa-exemplo fixed inset-x-0 bottom-0 z-50 flex min-h-11 items-center justify-center gap-2 px-4 text-center text-corpo font-bold tracking-[0.04em]"
      >
        <Icone nome="exemplo" tamanho={20} />
        {AVISO_DE_EXEMPLO}
      </p>
    </>
  )
}

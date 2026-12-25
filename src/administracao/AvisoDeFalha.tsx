import { Icone } from '../design/Icone'

/** A releitura falhou e o que está na tela é da última leitura boa. */
export function AvisoDeFalha({ aoTentar }: { aoTentar: () => void }) {
  return (
    <p role="alert" className="flex flex-wrap items-center gap-2 text-corpo text-ambar-texto">
      <Icone nome="atencao" tamanho={16} />
      Não foi possível atualizar agora. O que aparece é da última leitura.
      <button type="button" className="font-semibold underline" onClick={aoTentar}>
        Tentar de novo
      </button>
    </p>
  )
}

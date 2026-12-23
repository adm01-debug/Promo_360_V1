import { Icone } from '../design/Icone'
import { useEstadoDoExemplo } from './contexto'
import { definirModoDeExemplo, ROTULO_DA_CHAVE } from './modo'

/** Chave do modo de exemplo. Só aparece para o perfil master; nasce desligada a cada carga da página. */
export function ChaveDeExemplo() {
  const { permitido, ligado } = useEstadoDoExemplo()
  if (!permitido) return null
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      data-chave-de-exemplo
      onClick={() => definirModoDeExemplo(!ligado)}
      className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-pilula border px-3 text-legenda font-semibold ${
        ligado ? 'border-transparent bg-destaque text-sobre-destaque' : 'border-borda-controle text-texto hover:bg-relevo'
      }`}
    >
      <Icone nome="exemplo" tamanho={16} />
      {ROTULO_DA_CHAVE}
      <span
        aria-hidden="true"
        className={`relative h-4 w-7 rounded-pilula ${ligado ? 'bg-sobre-destaque/30' : 'bg-suave/30'}`}
      >
        <span className={`absolute top-0.5 h-3 w-3 rounded-pilula ${ligado ? 'left-3.5 bg-sobre-destaque' : 'left-0.5 bg-suave'}`} />
      </span>
    </button>
  )
}

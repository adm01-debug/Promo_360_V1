import { Icone } from '../design/Icone'
import { useEstadoDoExemplo } from './contexto'
import { definirModoDeExemplo, ROTULO_CURTO_DA_CHAVE, ROTULO_DA_CHAVE } from './modo'

/** Chave do modo de exemplo. Só aparece para o perfil master; nasce desligada a cada carga da página. */
export function ChaveDeExemplo() {
  const { permitido, ligado } = useEstadoDoExemplo()
  if (!permitido) return null
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={ROTULO_DA_CHAVE}
      title={ROTULO_DA_CHAVE}
      data-chave-de-exemplo
      onClick={() => definirModoDeExemplo(!ligado)}
      className={`inline-flex h-controle-m shrink-0 items-center gap-2 rounded-pilula px-4 text-corpo font-medium ${
        ligado ? 'bg-destaque text-sobre-destaque hover:brightness-95' : 'pilula-seletor hover:text-texto'
      }`}
    >
      <Icone nome="exemplo" tamanho={16} />
      {/* O rótulo inteiro só cabe no topo em tela larga; estreita, fica a forma curta (o nome lido é o inteiro). */}
      <span className="hidden amplo:inline">{ROTULO_DA_CHAVE}</span>
      <span aria-hidden="true" className="amplo:hidden">
        {ROTULO_CURTO_DA_CHAVE}
      </span>
      <span aria-hidden="true" className={`relative h-4 w-7 rounded-pilula ${ligado ? 'bg-sobre-destaque/30' : 'bg-suave/30'}`}>
        <span className={`absolute top-0.5 h-3 w-3 rounded-pilula ${ligado ? 'left-3.5 bg-sobre-destaque' : 'left-0.5 bg-suave'}`} />
      </span>
    </button>
  )
}

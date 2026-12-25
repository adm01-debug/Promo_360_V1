import type { ReactNode } from 'react'
import { ChipDeIcone } from './ChipDeIcone'
import type { NomeDoIcone } from './icones'
import { MarcaDeExemplo } from './MarcaDeExemplo'

interface Propriedades {
  icone: NomeDoIcone
  titulo: string
  /** Vai no título, para a seção apontar para ele com `aria-labelledby`. */
  id?: string
  nota?: string
  deExemplo?: boolean
  /** À direita: o estado, a contagem ou o controle do bloco. */
  children?: ReactNode
}

/** Cabeçalho de todo bloco do painel: disco de ícone, título e, à direita, o estado ou o controle. */
export function CabecalhoDeBloco({ icone, titulo, id, nota, deExemplo = false, children }: Propriedades) {
  return (
    <div data-cabecalho-de-bloco className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-3">
        <ChipDeIcone icone={icone} tamanho="medio" />
        <div className="flex min-w-0 flex-col">
          {/* `tabIndex` -1: quem leva a pessoa até a seção põe o foco no título dela. */}
          <h2 id={id} tabIndex={-1} className="text-titulo font-semibold">
            {titulo}
          </h2>
          {nota && <p className="text-legenda text-suave">{nota}</p>}
        </div>
        {deExemplo && <MarcaDeExemplo />}
      </div>
      {children}
    </div>
  )
}

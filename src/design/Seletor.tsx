import { useId } from 'react'
import { Icone } from './Icone'
import type { NomeDoIcone } from './icones'

interface Propriedades {
  rotulo: string
  icone: NomeDoIcone
  valor: string
  opcoes: readonly { id: string; rotulo: string }[]
  aoMudar: (id: string) => void
  /** Nota curta ao lado, lida junto com o campo. */
  nota?: string
  desabilitado?: boolean
}

/** Seletor em pílula. É um `select` nativo: teclado e leitor de tela funcionam sem código próprio. */
export function Seletor({ rotulo, icone, valor, opcoes, aoMudar, nota, desabilitado }: Propriedades) {
  const idDaNota = useId()
  return (
    <div className="flex min-w-0 items-center gap-2">
      <label className="relative flex min-w-0 items-center">
        <span className="sr-only">{rotulo}</span>
        <span aria-hidden="true" className="pointer-events-none absolute left-3.5 text-texto-secundario">
          <Icone nome={icone} tamanho={16} />
        </span>
        <select
          value={valor}
          disabled={desabilitado}
          onChange={(evento) => aoMudar(evento.target.value)}
          aria-describedby={nota ? idDaNota : undefined}
          className="pilula-seletor h-9 appearance-none py-0 pl-[2.375rem] pr-8 text-corpo font-medium hover:text-texto disabled:text-cinza-texto"
        >
          {opcoes.map((opcao) => (
            <option key={opcao.id} value={opcao.id}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-3 text-texto-secundario">
          <Icone nome="abaixo" tamanho={16} />
        </span>
      </label>
      {nota && (
        <span id={idDaNota} className="hidden max-w-[11rem] text-legenda leading-tight text-cinza-texto 2xl:inline">
          {nota}
        </span>
      )}
    </div>
  )
}

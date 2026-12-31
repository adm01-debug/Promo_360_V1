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
  const idDoCampo = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={idDoCampo} className="text-legenda font-semibold uppercase tracking-rotulo text-suave">
        {rotulo}
      </label>
      <div className="relative flex min-w-0 items-center">
        <span aria-hidden="true" className="pointer-events-none absolute left-4 text-texto-secundario">
          <Icone nome={icone} tamanho={16} />
        </span>
        <select
          id={idDoCampo}
          value={valor}
          disabled={desabilitado}
          onChange={(evento) => aoMudar(evento.target.value)}
          aria-describedby={nota ? idDaNota : undefined}
          className="pilula-seletor h-controle-m appearance-none py-0 pl-10 pr-8 text-corpo font-medium hover:text-texto disabled:text-cinza-texto"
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
      </div>
      {nota && (
        <span id={idDaNota} className="sr-only">
          {nota}
        </span>
      )}
    </div>
  )
}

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
}

/** Seletor em pílula. É um `select` nativo: teclado e leitor de tela funcionam sem código próprio. */
export function Seletor({ rotulo, icone, valor, opcoes, aoMudar, nota }: Propriedades) {
  const idDaNota = useId()
  return (
    <div className="flex items-center gap-2">
      <label className="relative flex items-center">
        <span className="sr-only">{rotulo}</span>
        <span aria-hidden="true" className="pointer-events-none absolute left-3 text-suave">
          <Icone nome={icone} tamanho={16} />
        </span>
        <select
          value={valor}
          onChange={(evento) => aoMudar(evento.target.value)}
          aria-describedby={nota ? idDaNota : undefined}
          className="min-h-10 appearance-none rounded-pilula border border-borda-controle bg-superficie/70 py-0 pl-9 pr-8 text-corpo font-medium text-texto hover:bg-relevo"
        >
          {opcoes.map((opcao) => (
            <option key={opcao.id} value={opcao.id}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-2.5 text-suave">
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

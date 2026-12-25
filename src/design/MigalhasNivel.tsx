import { Fragment } from 'react'
import { Icone } from './Icone'

export type NivelDaMigalha = 'empresa' | 'departamento' | 'pessoa'

interface Propriedades {
  /** Nome do nível empresa ("Todas as empresas" ou a emissora escolhida). */
  empresa: string
  setor?: string | null
  pessoa?: string | null
  /** Subir: clicar num nível acima do atual. Descer acontece clicando no item da tela. */
  aoSubir: (nivel: NivelDaMigalha) => void
}

/** Empresa → departamento → pessoa. Cada nível acima do atual é clicável para subir. */
export function MigalhasNivel({ empresa, setor, pessoa, aoSubir }: Propriedades) {
  const niveis: { nivel: NivelDaMigalha; nome: string }[] = [{ nivel: 'empresa', nome: empresa }]
  if (setor) niveis.push({ nivel: 'departamento', nome: setor })
  if (setor && pessoa) niveis.push({ nivel: 'pessoa', nome: pessoa })

  return (
    <nav aria-label="Nível" className="min-w-0">
      <ol className="flex min-w-0 flex-nowrap items-center gap-1 text-legenda text-suave">
        {niveis.map(({ nivel, nome }, indice) => {
          const atual = indice === niveis.length - 1
          return (
            <Fragment key={nivel}>
              {indice > 0 && (
                <li aria-hidden="true" className="flex shrink-0">
                  <Icone nome="direita" tamanho={16} />
                </li>
              )}
              <li data-nivel={nivel} title={nome} className="min-w-0 max-w-48 truncate">
                {atual ? (
                  <span aria-current="true" className="font-semibold text-texto">
                    {nome}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => aoSubir(nivel)}
                    className="min-h-controle-p max-w-full truncate rounded-controle px-1 underline-offset-2 hover:text-texto hover:underline"
                  >
                    {nome}
                    <span className="sr-only"> — subir para este nível</span>
                  </button>
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

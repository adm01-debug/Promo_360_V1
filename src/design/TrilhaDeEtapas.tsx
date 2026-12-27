import type { EstadoDoDado } from './estado'
import { inteiro } from './formato'
import { Icone } from './Icone'
import { GARGALO, vazioDoEstado } from './textosDeEstado'

export interface EtapaDaTrilha {
  nome: string
  quantidade: number | null
  /** Altura relativa da barra, de 0 a 1 (conta de desenho, já pronta). */
  proporcao: number | null
  gargalo: boolean
}

interface Propriedades {
  /** Nome do desenho para leitor de tela ("Jornada do pedido"). */
  rotulo: string
  /** Na ordem recebida: a ordem da jornada vem da ficha, o componente não reordena. */
  etapas: readonly EtapaDaTrilha[]
  estado: EstadoDoDado
}

/** Jornada como trilha: um nó por etapa, ligados por uma linha. Sem dado, só a trilha em traço fantasma. */
export function TrilhaDeEtapas({ rotulo, etapas, estado }: Propriedades) {
  const comDado = vazioDoEstado(estado) === null

  return (
    <ol aria-label={rotulo} tabIndex={0} data-trilha data-estado={comDado ? 'ok' : (vazioDoEstado(estado) ?? 'sem-dado')} className="flex overflow-x-auto pb-1">
      {etapas.map((etapa, indice) => {
        const temValor = comDado && etapa.quantidade !== null
        const gargalo = temValor && etapa.gargalo
        return (
          <li key={etapa.nome} data-etapa={etapa.nome} className="relative flex min-w-16 flex-1 flex-col items-center gap-2 px-1">
            <div className={`flex w-full flex-col items-center justify-end gap-1 ${comDado ? 'h-20' : 'h-10'}`}>
              {temValor ? (
                <>
                  <span className={`numero text-legenda font-semibold ${gargalo ? 'text-ambar-texto' : 'text-texto'}`}>{inteiro(etapa.quantidade)}</span>
                  <span
                    aria-hidden="true"
                    className={`w-6 rounded-t-bolha ${gargalo ? 'bg-ambar-texto/70' : 'bg-gradient-to-b from-destaque to-destaque/15'}`}
                    style={{ height: `${Math.max(8, (etapa.proporcao ?? 0) * 52)}px` }}
                  />
                </>
              ) : (
                <span aria-hidden="true" className="h-9 w-6 rounded-t-bolha border border-b-0 border-dashed border-borda-controle/60" />
              )}
            </div>
            {/* A linha que liga este nó ao seguinte. */}
            {indice < etapas.length - 1 && (
              <span aria-hidden="true" className={`absolute left-1/2 h-px w-full border-t border-dashed border-borda-controle/70 ${comDado ? 'top-[5.5rem]' : 'top-[3rem]'}`} />
            )}
            <span
              aria-hidden="true"
              className={`relative z-fixo h-3.5 w-3.5 shrink-0 rounded-pilula ${
                gargalo
                  ? 'bg-ambar-texto ring-4 ring-ambar-fundo'
                  : temValor
                    ? 'bg-destaque ring-4 ring-destaque/20'
                    : 'border border-dashed border-borda-controle bg-superficie'
              }`}
            />
            <span className="text-center text-legenda font-medium leading-tight text-suave first-letter:uppercase">{etapa.nome}</span>
            {gargalo && (
              <span className="inline-flex items-center gap-1 text-legenda font-semibold text-ambar-texto">
                <Icone nome="atencao" tamanho={16} />
                {GARGALO}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

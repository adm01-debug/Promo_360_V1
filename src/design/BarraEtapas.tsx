import { EstadoVazio } from './EstadoVazio'
import type { EstadoDoDado } from './estado'
import { duracao, inteiro, moedaCurta } from './formato'
import { Pilula } from './Pilula'
import { GARGALO, vazioDoEstado } from './textosDeEstado'

export interface Etapa {
  nome: string
  quantidade: number | null
  valor: number | null
  /** Dias úteis parados na etapa (mediana ou pior caso, já calculados pelo banco). */
  diasParados: number | null
  gargalo: boolean
  estado: EstadoDoDado
}

interface Propriedades {
  /** Nome do desenho para leitor de tela ("Jornada do pedido"). */
  rotulo: string
  /** Na ordem recebida: a ordem da jornada vem do dado, o componente não reordena. */
  etapas: readonly Etapa[]
}

/** Jornada por etapa. Não soma nem calcula percentual; marca um só gargalo. */
export function BarraEtapas({ rotulo, etapas }: Propriedades) {
  if (etapas.length === 0) return <EstadoVazio tipo="sem-dado" tamanho="secao" />

  const indiceDoGargalo = etapas.findIndex((e) => e.gargalo && e.estado === 'ok')
  // Altura da barra de cada etapa, relativa à maior quantidade recebida: conta de desenho.
  const maior = Math.max(1, ...etapas.map((e) => (e.estado === 'ok' ? (e.quantidade ?? 0) : 0)))

  return (
    <ol aria-label={rotulo} tabIndex={0} className="flex gap-2 overflow-x-auto pb-1">
      {etapas.map((etapa, indice) => {
        const vazio = vazioDoEstado(etapa.estado)
        const ehGargalo = indice === indiceDoGargalo
        return (
          <li
            key={etapa.nome}
            data-etapa={etapa.nome}
            data-estado={vazio ?? 'ok'}
            className={`flex min-w-36 flex-1 flex-col gap-2 rounded-controle border p-3 ${
              ehGargalo ? 'border-ambar-texto/50 bg-ambar-fundo/40' : 'border-borda bg-relevo'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-legenda font-semibold">
                <span className="numero mr-1 text-suave">{indice + 1}.</span>
                {etapa.nome}
              </p>
              {ehGargalo && (
                <Pilula tom="ambar" icone="atencao">
                  {GARGALO}
                </Pilula>
              )}
            </div>
            {vazio !== null ? (
              <EstadoVazio tipo={vazio} tamanho="cartao" detalhe="" />
            ) : (
              <>
                <div aria-hidden="true" className="flex h-10 items-end">
                  {etapa.quantidade !== null ? (
                    <div
                      className={`w-full rounded-t-bolha ${ehGargalo ? 'bg-ambar-texto/70' : 'bg-destaque'}`}
                      style={{ height: `${Math.max(8, (etapa.quantidade / maior) * 100)}%` }}
                    />
                  ) : (
                    <div className="hachura h-2 w-full rounded-t-bolha" />
                  )}
                </div>
                <dl className="flex flex-col gap-1 text-legenda">
                  <div className="flex justify-between gap-2">
                    <dt className="text-suave">Quantidade</dt>
                    <dd className="numero font-semibold">{inteiro(etapa.quantidade)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-suave">Valor</dt>
                    <dd className="numero font-semibold">{moedaCurta(etapa.valor)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-suave">Parado</dt>
                    <dd className="numero font-semibold">{duracao(etapa.diasParados, 'dias-uteis')}</dd>
                  </div>
                </dl>
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
}

import { EstadoVazio } from './EstadoVazio'
import type { EstadoDoDado } from './estado'
import { duracao, inteiro } from './formato'
import { vazioDoEstado } from './textosDeEstado'

export interface EtapaDoPedido {
  nome: string
  /** Tempo trabalhado, em minutos. */
  trabalhado: number | null
  /** Tempo de espera, em minutos. */
  espera: number | null
  /** Tempo na etapa quando a fonte ainda não separa trabalho de espera, em minutos. */
  total?: number | null
  /** Quantas vezes o pedido voltou a esta etapa. */
  voltas: number | null
  estado: EstadoDoDado
}

interface Propriedades {
  rotulo: string
  etapas: readonly EtapaDoPedido[]
  estado?: EstadoDoDado
  aoAbrir?: (etapa: string) => void
}

const soOTotal = (e: EtapaDoPedido) => e.trabalhado === null && e.espera === null && e.total != null

/** Tempo trabalhado × espera por etapa do pedido (Q42). Tempos em duração; nenhuma média. */
export function LinhaDoPedido({ rotulo, etapas, estado = 'ok', aoAbrir }: Propriedades) {
  const vazio = vazioDoEstado(estado)
  if (vazio !== null) return <EstadoVazio tipo={vazio} tamanho="secao" />
  if (etapas.length === 0) return <EstadoVazio tipo="sem-dado" tamanho="secao" />

  // Largura das barras relativa à etapa mais longa recebida: conta de desenho.
  const maior = Math.max(1, ...etapas.map((e) => (e.estado === 'ok' ? (soOTotal(e) ? (e.total ?? 0) : (e.trabalhado ?? 0) + (e.espera ?? 0)) : 0)))

  return (
    <figure aria-label={rotulo} className="flex flex-col gap-3">
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-legenda text-suave">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-5 rounded-pilula bg-texto" />
          trabalhado
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="padrao-espera h-3 w-5 rounded-pilula" />
          espera
        </span>
      </figcaption>
      <ol className="flex flex-col divide-y divide-borda">
        {etapas.map((etapa, indice) => {
          const vazioDaEtapa = vazioDoEstado(etapa.estado)
          const semTempo = etapa.trabalhado === null && etapa.espera === null && etapa.total == null
          const total = soOTotal(etapa)
          const tipo = vazioDaEtapa ?? (semTempo ? 'aguardando-implantacao' : null)
          return (
            <li key={etapa.nome} data-etapa={etapa.nome} className="grid grid-cols-[10rem_1fr] items-center gap-3 py-3">
              <p className="text-corpo font-medium">
                <span className="numero mr-1 text-suave">{indice + 1}.</span>
                {aoAbrir && tipo === null ? (
                  <button
                    type="button"
                    onClick={() => aoAbrir(etapa.nome)}
                    className="min-h-10 rounded-controle text-left underline-offset-2 hover:underline"
                  >
                    {etapa.nome}
                    <span className="sr-only"> — abrir as fontes</span>
                  </button>
                ) : (
                  etapa.nome
                )}
              </p>
              {tipo !== null ? (
                <EstadoVazio tipo={tipo} tamanho="cartao" detalhe="" />
              ) : (
                <div className="flex flex-col gap-2">
                  <div aria-hidden="true" className="flex h-4 overflow-hidden rounded-pilula bg-relevo">
                    {total && <div data-barra="total" className="bg-suave" style={{ width: `${((etapa.total ?? 0) / maior) * 100}%` }} />}
                    {etapa.trabalhado !== null && (
                      <div data-barra="trabalhado" className="bg-texto" style={{ width: `${(etapa.trabalhado / maior) * 100}%` }} />
                    )}
                    {etapa.espera !== null && (
                      <div data-barra="espera" className="padrao-espera" style={{ width: `${(etapa.espera / maior) * 100}%` }} />
                    )}
                  </div>
                  <p className="flex flex-wrap gap-x-4 text-legenda text-suave">
                    {total ? (
                      <span>
                        total <span className="numero font-semibold text-texto">{duracao(etapa.total ?? null)}</span> · aguardando implantação: falta o evento de início
                      </span>
                    ) : (
                      <>
                        <span>
                          trabalhado <span className="numero font-semibold text-texto">{duracao(etapa.trabalhado)}</span>
                        </span>
                        <span>
                          espera <span className="numero font-semibold text-texto">{duracao(etapa.espera)}</span>
                        </span>
                      </>
                    )}
                    {etapa.voltas !== null && etapa.voltas > 0 && (
                      <span>
                        voltou <span className="numero font-semibold text-texto">{inteiro(etapa.voltas)}</span>{' '}
                        {etapa.voltas === 1 ? 'vez' : 'vezes'}
                      </span>
                    )}
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </figure>
  )
}

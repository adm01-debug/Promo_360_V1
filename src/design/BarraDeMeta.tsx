import type { EstadoDoDado } from './estado'
import { formatar, type Formato } from './formato'
import { Silhueta, TracoFantasma } from './Silhueta'
import { vazioDoEstado } from './textosDeEstado'

export interface ParteDaBarra {
  rotulo: string
  valor: number | null
}

interface Propriedades {
  /** Nome do desenho para leitor de tela ("O mês até aqui"). */
  rotulo: string
  /** Na ordem em que se somam na barra: a primeira é o que já aconteceu, a última é a previsão. */
  partes: readonly ParteDaBarra[]
  meta: number | null
  formato?: Formato
  estado: EstadoDoDado
}

/** Tom de cada parte, da mais firme à mais incerta; a última (previsão) é hachurada. */
const TOM = ['bg-destaque', 'bg-destaque/55', 'faixa-prevista'] as const
const PONTO = ['bg-destaque', 'bg-destaque/55', 'faixa-prevista'] as const

/** Barra de partes somadas contra a meta. Sem dado, guarda o lugar em traço fantasma: os nomes ficam, os valores não. */
export function BarraDeMeta({ rotulo, partes, meta, formato = 'moeda-curta', estado }: Propriedades) {
  const comDado = vazioDoEstado(estado) === null && partes.every((p) => p.valor !== null)
  const soma = partes.reduce((total, parte) => total + (parte.valor ?? 0), 0)
  // Escala do desenho: a meta fica a 86% da largura, a não ser que a soma passe dela.
  const escala = Math.max(soma, (meta ?? 0) / 0.86, 1)
  const descricao = comDado
    ? `${rotulo}: ${partes.map((p) => `${p.rotulo} ${formatar(p.valor, formato)}`).join(', ')}${meta !== null ? `; meta ${formatar(meta, formato)}` : ''}`
    : rotulo

  return (
    <div data-barra-de-meta data-estado={comDado ? 'ok' : (vazioDoEstado(estado) ?? 'sem-dado')} className="flex flex-col gap-4">
      {comDado ? (
        <div role="img" aria-label={descricao} className="relative pt-5">
          <div className="flex h-4 overflow-hidden rounded-pilula bg-suave/15">
            {partes.map((parte, i) => (
              <span key={parte.rotulo} className={TOM[Math.min(i, TOM.length - 1)]} style={{ width: `${((parte.valor ?? 0) / escala) * 100}%` }} />
            ))}
          </div>
          {meta !== null && (
            <span className="absolute bottom-0 top-0 flex flex-col items-center" style={{ left: `${(meta / escala) * 100}%` }}>
              <span className="-translate-x-1/2 whitespace-nowrap text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-suave">meta</span>
              <span className="w-0.5 flex-1 rounded-pilula bg-texto" />
            </span>
          )}
        </div>
      ) : (
        <Silhueta tipo="barra-meta" className="h-10 w-full" />
      )}

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 2xl:grid-cols-4">
        {[...partes, { rotulo: 'Meta', valor: meta }].map((parte, i) => (
          <div key={parte.rotulo} className="flex min-w-0 flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-legenda text-suave">
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-pilula ${
                  !comDado ? 'border border-dashed border-borda-controle' : i < partes.length ? PONTO[Math.min(i, PONTO.length - 1)] : 'bg-texto'
                }`}
              />
              <span className="truncate">{parte.rotulo}</span>
            </dt>
            <dd className="numero text-titulo font-semibold">
              {comDado && parte.valor !== null ? formatar(parte.valor, formato) : <TracoFantasma largura="3.5rem" alto />}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

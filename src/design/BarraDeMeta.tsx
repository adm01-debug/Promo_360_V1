import type { EstadoDoDado } from './estado'
import { formatar, type Formato } from './formato'
import { COR_DA_FATIA } from './graficos/tema'
import { Rosca } from './Rosca'
import { Silhueta, TracoFantasma } from './Silhueta'
import { vazioDoEstado } from './textosDeEstado'

export interface ParteDaBarra {
  rotulo: string
  /** O tamanho da fatia. */
  valor: number | null
  /** O que a legenda diz, quando não é o tamanho da fatia (números acumulados). */
  mostrar?: number | null
}

interface Propriedades {
  /** Nome do desenho para leitor de tela ("O mês até aqui"). */
  rotulo: string
  /** Na ordem em que se somam na barra: a primeira é o que já aconteceu, a última é a previsão. */
  partes: readonly ParteDaBarra[]
  meta: number | null
  formato?: Formato
  estado: EstadoDoDado
  /** `rosca`: as partes viram fatias de uma rosca contra a meta, com o total no centro. */
  forma?: 'barra' | 'rosca'
  /** Desenha com o que houver: basta a primeira parte; as que faltam ficam em traço fantasma. */
  parcial?: boolean
}

/** Tom de cada parte, da mais firme à mais incerta; a última (previsão) é hachurada. */
const TOM = ['bg-barra', 'bg-destaque/55', 'faixa-prevista'] as const
const PONTO = ['bg-barra', 'bg-destaque/55', 'faixa-prevista'] as const

/** Barra (ou rosca) de partes somadas contra a meta. Sem dado, guarda o lugar em traço fantasma: os nomes ficam, os valores não. */
export function BarraDeMeta({ rotulo, partes, meta, formato = 'moeda-curta', estado, forma = 'barra', parcial = false }: Propriedades) {
  const temOsNumeros = parcial ? partes[0]?.valor != null : partes.every((p) => p.valor !== null)
  const comDado = vazioDoEstado(estado) === null && temOsNumeros
  const escrito = (p: ParteDaBarra) => (p.mostrar === undefined ? p.valor : p.mostrar)
  const soma = partes.reduce((total, parte) => total + (parte.valor ?? 0), 0)
  // Escala do desenho: a meta fica a 86% da largura, a não ser que a soma passe dela.
  const escala = Math.max(soma, (meta ?? 0) / 0.86, 1)
  const descricao = comDado
    ? `${rotulo}: ${partes.filter((p) => escrito(p) !== null).map((p) => `${p.rotulo} ${formatar(escrito(p), formato)}`).join(', ')}${meta !== null ? `; meta ${formatar(meta, formato)}` : ''}`
    : rotulo
  const rosca = forma === 'rosca'
  const ultima = partes.length - 1

  const legenda = (
    <dl className={`grid min-w-0 gap-x-3 gap-y-3 ${rosca ? 'min-w-52 flex-1 grid-cols-2' : 'grid-cols-2 2xl:grid-cols-4'}`}>
      {[...partes, { rotulo: 'Meta', valor: meta }].map((parte: ParteDaBarra, i) => (
        <div key={parte.rotulo} className="flex min-w-0 flex-col gap-1">
          {/* Na tela o valor vem antes do nome (a ordem na marcação continua nome → valor). */}
          <dt title={parte.rotulo} className="order-2 truncate pl-5 text-corpo leading-snug text-suave">{parte.rotulo}</dt>
          <dd className={`numero order-1 flex items-center gap-3 font-semibold leading-tight ${rosca ? 'text-subtitulo' : 'text-numero'}`}>
            <span
              aria-hidden="true"
              style={comDado && rosca && i < ultima ? { background: COR_DA_FATIA[i % COR_DA_FATIA.length] } : undefined}
              className={`h-2.5 w-2.5 shrink-0 rounded-pilula ${
                !comDado
                  ? 'border border-dashed border-borda-controle'
                  : i >= partes.length
                    ? 'bg-texto'
                    : i === ultima
                      ? 'faixa-prevista'
                      : rosca
                        ? ''
                        : PONTO[Math.min(i, PONTO.length - 1)]
              }`}
            />
            {comDado && escrito(parte) !== null ? formatar(escrito(parte), formato) : <TracoFantasma largura="3.5rem" alto />}
          </dd>
        </div>
      ))}
    </dl>
  )

  if (rosca) {
    return (
      <div
        data-barra-de-meta
        data-forma="rosca"
        data-estado={comDado ? 'ok' : (vazioDoEstado(estado) ?? 'sem-dado')}
        className="flex flex-wrap items-center gap-x-6 gap-y-4"
      >
        {comDado ? (
          <Rosca
            rotulo={descricao}
            tamanho={160}
            total={meta}
            fatias={partes.map((parte, i) => ({ rotulo: parte.rotulo, valor: parte.valor ?? 0, prevista: i === ultima }))}
          >
            <span className="numero text-corpo font-semibold leading-none">{formatar(soma, formato)}</span>
            {meta !== null && <span className="mt-1 text-legenda text-suave">de {formatar(meta, formato)}</span>}
          </Rosca>
        ) : (
          <Silhueta tipo="rosca" className="h-40 w-40" />
        )}
        {legenda}
      </div>
    )
  }

  return (
    <div data-barra-de-meta data-estado={comDado ? 'ok' : (vazioDoEstado(estado) ?? 'sem-dado')} className="flex flex-col gap-4">
      {comDado ? (
        <div role="img" aria-label={descricao} className="relative pt-5">
          <div className="flex h-4 overflow-hidden rounded-pilula bg-trilha">
            {partes.map((parte, i) => (
              <span key={parte.rotulo} className={TOM[Math.min(i, TOM.length - 1)]} style={{ width: `${((parte.valor ?? 0) / escala) * 100}%` }} />
            ))}
          </div>
          {meta !== null && (
            <span className="absolute bottom-0 top-0 flex flex-col items-center" style={{ left: `${(meta / escala) * 100}%` }}>
              <span className="-translate-x-1/2 whitespace-nowrap text-legenda font-semibold uppercase tracking-rotulo text-suave">meta</span>
              <span className="w-0.5 flex-1 rounded-pilula bg-texto" />
            </span>
          )}
        </div>
      ) : (
        <Silhueta tipo="barra-meta" className="h-10 w-full" />
      )}
      {legenda}
    </div>
  )
}

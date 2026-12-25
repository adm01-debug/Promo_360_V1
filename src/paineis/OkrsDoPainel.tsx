// Os objetivos do trimestre do painel: o texto vem da ficha; a meta numérica e o número atingido,
// quando existem, vêm do banco.
import type { MetaDoOkr } from '../dados/useMetasOkr'
import { AvisoDeFrescor } from '../design/AvisoDeFrescor'
import { formatar, percentual } from '../design/formato'
import { Superficie } from '../design/Superficie'
import { SUA_META, VALOR_A_INFORMAR } from '../design/textosDeEstado'
import { atingimento } from './metasDoOkr'
import type { NumeroNaTela } from './dadosReais'
import { objetivosDaFicha } from './okrs'
import { META_DO_OKR, METAS_NAO_LIDAS, PERCENTUAL_SO_DO_TOTAL, SEM_NUMERO_AINDA, SEM_OKR, atingidoDaMeta } from './textos'

/** As lacunas do texto da ficha (meta e valor atual) aparecem por extenso e em cinza, no lugar em que estão. */
function ComEmBranco({ texto }: { texto: string }) {
  return texto.split(/(\[(?:SUA META|VALOR ATUAL)\])/).map((parte, i) =>
    i % 2 === 1 ? (
      <span key={i} data-em-branco className="whitespace-nowrap font-semibold text-cinza-texto">
        {parte.includes('META') ? SUA_META : VALOR_A_INFORMAR}
      </span>
    ) : (
      parte
    ),
  )
}

interface Propriedades {
  okrs: readonly string[]
  metas: readonly MetaDoOkr[]
  falhouAoLerMetas?: boolean
  /** Falso com filtro ou outro período: a meta é do total da empresa. */
  comparavel: boolean
  /** O número já lido pelo painel, por código do catálogo. */
  numeroDe: (codigo: string) => NumeroNaTela | null
}

export function OkrsDoPainel({ okrs, metas, falhouAoLerMetas = false, comparavel, numeroDe }: Propriedades) {
  if (okrs.length === 0) {
    return (
      <Superficie>
        <p className="text-corpo text-suave">{SEM_OKR}</p>
      </Superficie>
    )
  }
  return (
    <>
      {falhouAoLerMetas && <AvisoDeFrescor>{METAS_NAO_LIDAS}</AvisoDeFrescor>}
      <div className="grid items-start gap-[var(--vao-da-grade)] lg:grid-cols-2">
        {objetivosDaFicha(okrs).map((okr) => (
          <Superficie key={okr.objetivo} respiro="nenhum" data-okr className="overflow-hidden">
            <h3 className="border-b border-borda px-5 py-4 text-corpo font-semibold leading-snug">
              <ComEmBranco texto={okr.objetivo} />
            </h3>
            <ul className="divide-y divide-borda">
              {okr.resultados.map((resultado) => {
                const meta = metas.find((m) => m.trecho === resultado)
                const lido = meta ? atingimento(meta, comparavel && meta.indicadorCodigo ? numeroDe(meta.indicadorCodigo) : null) : null
                return (
                  <li key={resultado} data-resultado-chave className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 px-5 py-4">
                    <p className="min-w-0 flex-1 basis-64 text-corpo">
                      <ComEmBranco texto={resultado} />
                    </p>
                    {lido && (
                      <p data-meta-do-okr className="flex flex-col items-end text-legenda text-suave">
                        <span>
                          {META_DO_OKR} <span className="numero font-semibold text-texto">{formatar(lido.alvo, lido.formato)}</span>
                        </span>
                        <span className="numero">
                          {lido.percentual !== null && lido.valor !== null && lido.dentro !== null
                            ? atingidoDaMeta(formatar(lido.valor, lido.formato), percentual(lido.percentual, 0), lido.dentro)
                            : comparavel
                              ? SEM_NUMERO_AINDA
                              : PERCENTUAL_SO_DO_TOTAL}
                        </span>
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          </Superficie>
        ))}
      </div>
    </>
  )
}

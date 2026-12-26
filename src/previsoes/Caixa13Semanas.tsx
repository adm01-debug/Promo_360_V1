// PRV-10: as 13 semanas, quanto de cada uma é fato e quanto é estimativa, e onde o caixa aperta.
import { dataHora, formatar } from '../design/formato'
import { LinkDeTexto } from '../design/LinkDeTexto'
import { Pilula } from '../design/Pilula'
import { SeloOrigem } from '../design/SeloOrigem'
import { Superficie } from '../design/Superficie'
import { TEXTO_DO_SELO } from '../design/textosDeEstado'
import { apertos, diaEMes, type LinhaComValor } from './caixa'
import type { CaixaMinimo } from './useCaixaMinimo'
import { DEFINA_O_MINIMO, MARCA_ABAIXO, MARCA_APERTADA, MINIMO_NAO_LIDO, MINIMO_SO_NO_TOTAL, ROTA_DA_CONFIANCA, TITULO_DO_CAIXA } from './textos'

const reais = (valor: number | null) => (valor === null ? '—' : formatar(valor, 'moeda'))
/** Na tabela, curto para caberem mais semanas; o valor inteiro fica no `title` da célula. */
const curto = (valor: number | null) => (valor === null ? '—' : formatar(valor, 'moeda-curta'))
/** As duas marcas de uma semana. */
function Marcas({ apertada, abaixo }: { apertada: boolean; abaixo: boolean }) {
  if (!apertada && !abaixo) return null
  return (
    <span className="flex flex-wrap gap-1">
      {apertada && <Pilula tom="ambar">{MARCA_APERTADA}</Pilula>}
      {abaixo && <Pilula tom="critico">{MARCA_ABAIXO}</Pilula>}
    </span>
  )
}

export function Caixa13Semanas({ semanas, minimo, total, semAtualizacaoDesde }: { semanas: LinhaComValor[]; minimo: CaixaMinimo; total: boolean; semAtualizacaoDesde: Date | null }) {
  const [primeira] = semanas
  if (!primeira) return null
  const comparavel = total && typeof minimo === 'number' ? minimo : null
  const { maisApertada, cruza } = apertos(semanas, comparavel)
  const aviso = !total ? MINIMO_SO_NO_TOTAL : minimo === 'falha' ? MINIMO_NAO_LIDO : minimo === null ? DEFINA_O_MINIMO : null
  const linhas: [string, (s: LinhaComValor, escrever: (v: number | null) => string) => string][] = [
    ['Saldo previsto', (s, e) => e(s.valor)],
    ['Já é fato', (s, e) => e(s.fato)],
    ['Estimativa', (s, e) => e(s.estimado)],
    ['Faixa', (s, e) => (s.faixa ? `${e(s.faixa.minimo)} a\n${e(s.faixa.maximo)}` : '—')],
  ]
  return (
    <Superficie como="article" data-codigo={primeira.codigo} className="col-span-full flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-titulo font-semibold">{TITULO_DO_CAIXA}</h3>
        <Pilula tom="destaque" icone="previsao">
          previsão
        </Pilula>
      </div>
      {comparavel !== null && (
        <p className="text-corpo" data-resumo-do-caixa>
          {cruza ? `Cruza o mínimo de ${reais(comparavel)} na semana até ${diaEMes(cruza.alvoFim)}.` : `Não cruza o mínimo de ${reais(comparavel)} nas semanas publicadas.`}
        </p>
      )}
      {aviso && <p className="text-legenda text-suave">{aviso}</p>}
      {/* No celular, treze colunas não cabem: uma semana por linha. */}
      <ul className="flex flex-col sm:hidden" aria-label={TITULO_DO_CAIXA}>
        {semanas.map((s) => (
          <li key={s.horizonte} data-semana-em-lista={s.horizonte} className="flex flex-col gap-1 border-t border-borda py-2">
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-legenda font-semibold">até {diaEMes(s.alvoFim)}</span>
              <span className="numero text-corpo font-semibold">{reais(s.valor)}</span>
            </span>
            <span className="numero text-legenda text-suave">
              fato {curto(s.fato)} · estimativa {curto(s.estimado)}
              {s.faixa && ` · de ${curto(s.faixa.minimo)} a ${curto(s.faixa.maximo)}`}
            </span>
            <Marcas apertada={s === maisApertada} abaixo={comparavel !== null && s.valor < comparavel} />
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto sm:block" tabIndex={0} role="region" aria-label={TITULO_DO_CAIXA}>
        <table className="w-full border-separate border-spacing-x-3 border-spacing-y-1 text-legenda">
          <thead>
            <tr>
              <th scope="col" className="sr-only">
                Semana até
              </th>
              {semanas.map((s) => (
                <th key={s.horizonte} scope="col" data-semana={s.horizonte} className="whitespace-nowrap text-right align-top font-semibold">
                  até {diaEMes(s.alvoFim)}
                  <span className="mt-1 flex flex-col items-end gap-1">
                    <Marcas apertada={s === maisApertada} abaixo={comparavel !== null && s.valor < comparavel} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {linhas.map(([rotulo, texto]) => (
              <tr key={rotulo}>
                <th scope="row" className="whitespace-nowrap text-left font-normal text-suave">
                  {rotulo}
                </th>
                {semanas.map((s) => (
                  <td key={s.horizonte} className="numero whitespace-pre text-right align-top" title={texto(s, reais)}>
                    {texto(s, curto)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-legenda text-suave">
        {primeira.selo && `${TEXTO_DO_SELO[primeira.selo]} · `}
        {primeira.geradoEm && `prevista em ${dataHora(new Date(primeira.geradoEm))} · `}
        <LinkDeTexto para={ROTA_DA_CONFIANCA}>posso confiar?</LinkDeTexto>
      </p>
      <SeloOrigem fonte="Fator X" atualizadoEm={primeira.geradoEm} referenciaAbrir={primeira.explicacaoRef} limiteEmMinutos={36 * 60} semAtualizacaoDesde={semAtualizacaoDesde} />
    </Superficie>
  )
}

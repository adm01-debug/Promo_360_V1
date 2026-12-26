// PRV-11: um choque por vez. A resposta é uma só: quanto falta ou quanto sobra em relação ao mínimo.
import { formatar } from '../design/formato'
import { Pilula } from '../design/Pilula'
import { SeloOrigem } from '../design/SeloOrigem'
import { Superficie } from '../design/Superficie'
import { CENARIOS_DE_CAIXA, diaEMes, type LinhaComValor } from './caixa'
import type { CaixaMinimo } from './useCaixaMinimo'
import { DEFINA_O_MINIMO, MINIMO_NAO_LIDO, MINIMO_SO_NO_TOTAL, TITULO_DOS_CENARIOS } from './textos'

const reais = (valor: number) => formatar(valor, 'moeda')

export function CenariosCaixa({ cenarios, minimo, total, semAtualizacaoDesde }: { cenarios: LinhaComValor[]; minimo: CaixaMinimo; total: boolean; semAtualizacaoDesde: Date | null }) {
  const [primeiro] = cenarios
  if (!primeiro) return null
  const comparavel = total && typeof minimo === 'number' ? minimo : null
  const aviso = !total ? MINIMO_SO_NO_TOTAL : minimo === 'falha' ? MINIMO_NAO_LIDO : minimo === null ? DEFINA_O_MINIMO : null
  return (
    <Superficie como="article" data-codigo={primeiro.codigo} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-titulo font-semibold">{TITULO_DOS_CENARIOS}</h3>
        <Pilula tom="destaque" icone="previsao">
          previsão
        </Pilula>
      </div>
      {aviso && <p className="text-legenda text-suave">{aviso}</p>}
      <ul className="flex flex-col gap-3">
        {cenarios.map((c) => (
          <li key={c.horizonte} data-cenario={c.horizonte} className="flex flex-col gap-1 border-t border-borda pt-3">
            <span className="text-corpo font-semibold">{CENARIOS_DE_CAIXA[c.horizonte]}</span>
            <span className="text-corpo">
              {comparavel === null
                ? `Menor saldo: ${reais(c.valor)}, na semana até ${diaEMes(c.alvoFim)}.`
                : c.valor < comparavel
                  ? `Cruza o mínimo: faltam ${reais(comparavel - c.valor)} na semana até ${diaEMes(c.alvoFim)}.`
                  : `Não cruza: folga de ${reais(c.valor - comparavel)}.`}
            </span>
          </li>
        ))}
      </ul>
      <SeloOrigem fonte="Fator X" atualizadoEm={primeiro.geradoEm} referenciaAbrir={primeiro.explicacaoRef} limiteEmMinutos={36 * 60} semAtualizacaoDesde={semAtualizacaoDesde} />
    </Superficie>
  )
}

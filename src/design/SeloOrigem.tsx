import { Icone } from './Icone'
import { dataHora, haQuantoTempo } from './formato'
import { naoAtualizado } from './frescor'
import { DESATUALIZADO, FONTE_NAO_LIGADA, SEM_HORA, VIRA_DE } from './textosDeEstado'

export interface Origem {
  /** Nome do sistema dono do dado. */
  fonte?: string | null
  atualizadoEm?: Date | string | null
  /** Endereço do item no sistema dono; abre em aba nova. O painel só enxerga (Q57). */
  referenciaAbrir?: string | null
  /** Dado mais velho que isto ganha a marca "desatualizado". */
  limiteEmMinutos?: number
  /** Até quando o número vale (quem calcula é o banco). Passou: "desatualizado". */
  validoAte?: Date | string | null
  /** A fonte está muda ou com erro: o número é "desatualizado" mesmo recém-gerado. */
  fonteComProblema?: boolean
  /** A releitura falhou: hora da última que deu certo. */
  semAtualizacaoDesde?: Date | null
}

interface Propriedades extends Origem {
  /** Sistema de onde o número vai vir quando a fonte for ligada. Só aparece enquanto não há fonte. */
  prevista?: string | null
  agora?: Date
  className?: string
}

const ehEnderecoSeguro = (endereco: string) => /^https?:\/\//i.test(endereco)

/** De onde veio o número e quando foi atualizado. Sem fonte, não mostra hora nenhuma. */
export function SeloOrigem({ fonte, atualizadoEm, referenciaAbrir, prevista, limiteEmMinutos, validoAte, fonteComProblema, semAtualizacaoDesde, agora, className = '' }: Propriedades) {
  const base = `flex flex-wrap items-center gap-x-2 gap-y-1 text-legenda text-suave ${className}`.trim()

  if (!fonte) {
    return (
      <p data-origem="sem-fonte" className={base}>
        <Icone nome="sem-dado" tamanho={16} />
        {FONTE_NAO_LIGADA}
        {prevista && (
          <span data-fonte-prevista className="min-w-0 truncate" title={prevista}>
            · {VIRA_DE} <span className="font-medium text-texto">{prevista}</span>
          </span>
        )}
      </p>
    )
  }

  const momento = atualizadoEm ? new Date(atualizadoEm) : null
  const valido = momento !== null && !Number.isNaN(momento.getTime())
  const idadeEmMinutos = valido ? ((agora ?? new Date()).getTime() - momento.getTime()) / 60_000 : null
  const vencido = Boolean(validoAte) && new Date(validoAte as Date | string).getTime() < (agora ?? new Date()).getTime()
  const velho = fonteComProblema || vencido || (limiteEmMinutos !== undefined && idadeEmMinutos !== null && idadeEmMinutos > limiteEmMinutos)

  return (
    <p data-origem="com-fonte" className={base}>
      <span>
        Fonte: <span className="font-medium text-texto">{fonte}</span>
      </span>
      {valido ? (
        <time dateTime={momento.toISOString()} title={dataHora(momento)}>
          atualizado {haQuantoTempo(momento, agora)}
        </time>
      ) : (
        <span>{SEM_HORA}</span>
      )}
      {velho && (
        <span className="inline-flex items-center gap-1 font-semibold text-ambar-texto">
          <Icone nome="relogio" tamanho={16} />
          {DESATUALIZADO}
        </span>
      )}
      {semAtualizacaoDesde && (
        <span className="inline-flex items-center gap-1 font-semibold text-ambar-texto">
          <Icone nome="erro" tamanho={16} />
          {naoAtualizado(semAtualizacaoDesde)}
        </span>
      )}
      {referenciaAbrir && ehEnderecoSeguro(referenciaAbrir) && (
        <a
          href={referenciaAbrir}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-fixo inline-flex min-h-6 items-center gap-1 font-medium text-destaque-texto underline-offset-2 hover:underline"
        >
          Abrir no {fonte}
          <Icone nome="abrir-fora" tamanho={16} />
          <span className="sr-only">(abre em outra aba)</span>
        </a>
      )}
    </p>
  )
}

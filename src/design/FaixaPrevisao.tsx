import type { ReactNode } from 'react'
import { EstadoVazio } from './EstadoVazio'
import type { EstadoDoDado } from './estado'
import { dataHora, formatar, percentual, type Formato } from './formato'
import { Pilula } from './Pilula'
import { SeloOrigem, type Origem } from './SeloOrigem'
import { Superficie } from './Superficie'
import { ValorComUnidade } from './ValorComUnidade'
import {
  ACERTO_NAO_MEDIDO,
  PREVISAO_SEM_FAIXA,
  TEXTO_DO_SELO,
  vazioDoEstado,
  type SeloDePrevisao,
} from './textosDeEstado'

export interface Faixa {
  minimo: number
  maximo: number
  /** Como ler a faixa, nas palavras do livro de previsões ("8 em cada 10 vezes fica entre…"). */
  texto?: string
}

interface Propriedades {
  /** Código da previsão: `PRV-01` a `PRV-20`. */
  codigo: string
  rotulo: string
  /** Tudo abaixo espelha `previsao.leitura`: o componente não calcula número nenhum. */
  maisProvavel: number | null
  faixa: Faixa | null
  /** Parte que já aconteceu. */
  fato: number | null
  /** Parte que ainda é estimativa. */
  estimado: number | null
  selo: SeloDePrevisao
  /** Erro médio em pontos percentuais, medido pelo Fator X. `null` = ainda sem medições que bastem. */
  erroMedio: number | null
  /** Errou mais que a conta simples nas últimas medições. */
  piorQueSimples?: boolean
  /** Prazo da previsão, ou a pergunta que ela responde. */
  nota?: string
  meta?: number | null
  /** O que a mesma previsão dizia no dia publicado antes. */
  anterior?: number | null
  /** O que falta para haver número; só aparece no estado vazio. */
  detalheDoVazio?: string
  /** Demais prazos e cenários da mesma previsão. */
  children?: ReactNode
  previstaEm: Date | string | null
  formato: Formato
  origem?: Origem
  estado: EstadoDoDado
  /** Abre a página "posso confiar?" (nasce na F8). */
  aoAbrirConfianca?: () => void
}

/** Posição na barra, de 0 a 100. É conta de desenho, não de negócio. */
const posicao = (valor: number, minimo: number, maximo: number) =>
  maximo === minimo ? 50 : Math.min(100, Math.max(0, ((valor - minimo) / (maximo - minimo)) * 100))

/** Cartão padrão de previsão (Q36): número mais provável, faixa, fato × estimado, acerto, data e selo. */
export function FaixaPrevisao({
  codigo,
  rotulo,
  maisProvavel,
  faixa,
  fato,
  estimado,
  selo,
  erroMedio,
  piorQueSimples = false,
  nota,
  meta = null,
  anterior = null,
  detalheDoVazio,
  children,
  previstaEm,
  formato,
  origem,
  estado,
  aoAbrirConfianca,
}: Propriedades) {
  const vazio = vazioDoEstado(estado)
  const cabecalho = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0">
        <h3 className="text-titulo font-semibold">{rotulo}</h3>
        {nota && <p className="text-legenda text-suave">{nota}</p>}
      </div>
      <Pilula tom="destaque" icone="previsao">
        previsão
      </Pilula>
    </div>
  )

  // Fato não tem faixa; estimativa sem faixa não é mostrada.
  const faltaFaixa = faixa === null && selo !== 'baseada-em-fatos'
  if (vazio !== null || maisProvavel === null || faltaFaixa) {
    return (
      <Superficie como="article" data-codigo={codigo} data-estado={vazio ?? 'sem-dado'} className="flex flex-col gap-3">
        {cabecalho}
        <EstadoVazio
          tipo={vazio ?? 'sem-dado'}
          tamanho="cartao"
          detalhe={vazio === null && faltaFaixa && maisProvavel !== null ? PREVISAO_SEM_FAIXA : detalheDoVazio}
        />
      </Superficie>
    )
  }

  // A barra vai do menor ao maior valor recebido, para caber o fato, a faixa e o ponto.
  const recebidos = [...(faixa ? [faixa.minimo, faixa.maximo] : []), maisProvavel, ...(fato !== null ? [fato] : [])]
  const inicio = Math.min(0, ...recebidos)
  const fim = Math.max(...recebidos)
  const em = (valor: number) => `${posicao(valor, inicio, fim)}%`

  return (
    <Superficie como="article" data-codigo={codigo} data-estado="ok" className="flex flex-col gap-4">
      {cabecalho}

      <div className="flex flex-col gap-1">
        <p className="text-legenda text-suave">Mais provável</p>
        <div data-mais-provavel>
          <ValorComUnidade texto={formatar(maisProvavel, formato)} />
        </div>
        {faixa && (
          <p className="text-corpo text-suave">
            Faixa: de <span className="numero font-medium text-texto">{formatar(faixa.minimo, formato)}</span> a{' '}
            <span className="numero font-medium text-texto">{formatar(faixa.maximo, formato)}</span>
            {faixa.texto && <> — {faixa.texto}</>}
          </p>
        )}
        {meta !== null && (
          <p className="text-corpo text-suave">
            Meta: <span className="numero font-medium text-texto">{formatar(meta, formato)}</span>
          </p>
        )}
        {anterior !== null && (
          <p data-anterior className="text-legenda text-suave">
            Antes era <span className="numero">{formatar(anterior, formato)}</span>
          </p>
        )}
      </div>

      <div aria-hidden="true" data-barra-da-faixa className="relative h-9">
        <div className="absolute inset-x-0 top-3 h-3 rounded-pilula bg-cinza-fundo" />
        {faixa && (
          <div
            className="absolute top-3 h-3 rounded-pilula bg-destaque/35"
            style={{ left: em(faixa.minimo), right: `${100 - posicao(faixa.maximo, inicio, fim)}%` }}
          />
        )}
        {fato !== null && (
          <>
            <div data-parte="fato" className="absolute left-0 top-3 h-3 rounded-pilula bg-texto" style={{ width: em(fato) }} />
            <div
              data-parte="estimado"
              className="absolute top-[1.0625rem] border-t-2 border-dashed border-texto/60"
              style={{ left: em(fato), right: `${100 - posicao(maisProvavel, inicio, fim)}%` }}
            />
          </>
        )}
        <div
          className="absolute top-1.5 h-6 w-6 -translate-x-1/2 rounded-pilula border-4 border-superficie bg-destaque shadow-sombra-1"
          style={{ left: em(maisProvavel) }}
        />
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-legenda">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2 w-5 rounded-pilula bg-texto" />
          <dt className="text-suave">Fato</dt>
          <dd className="numero font-semibold">{formatar(fato, formato)}</dd>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="w-5 border-t-2 border-dashed border-texto/60" />
          <dt className="text-suave">Estimado</dt>
          <dd className="numero font-semibold">{formatar(estimado, formato)}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center gap-2 text-legenda text-suave">
        <Pilula tom="neutro">{TEXTO_DO_SELO[selo]}</Pilula>
        <span data-acerto>
          {erroMedio === null ? ACERTO_NAO_MEDIDO : <>errou em média <span className="numero font-semibold text-texto">{percentual(erroMedio, 0)}</span></>}
        </span>
        {piorQueSimples && <Pilula tom="ambar">pior que a conta simples</Pilula>}
        {previstaEm && <span>· prevista em {dataHora(previstaEm)}</span>}
        {aoAbrirConfianca && (
          <button
            type="button"
            onClick={aoAbrirConfianca}
            className="ml-auto inline-flex min-h-10 items-center rounded-controle px-2 font-semibold text-destaque-texto underline-offset-2 hover:underline"
          >
            posso confiar?
          </button>
        )}
      </div>

      {children}

      <SeloOrigem {...origem} className="border-t border-borda pt-3" />
    </Superficie>
  )
}

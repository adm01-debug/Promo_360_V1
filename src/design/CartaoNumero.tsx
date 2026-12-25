import type { ReactNode } from 'react'
import { ChipDeIcone } from './ChipDeIcone'
import { Comparacao, type DadosDaComparacao } from './Comparacao'
import { EstadoVazio } from './EstadoVazio'
import type { NomeDoIcone } from './icones'
import type { EstadoDoDado } from './estado'
import { formatar, partesDoValor, percentual, type Formato } from './formato'
import { MarcaDeExemplo } from './MarcaDeExemplo'
import { SeloOrigem, type Origem } from './SeloOrigem'
import { Silhueta, type TipoDeSilhueta } from './Silhueta'
import { Superficie } from './Superficie'
import { SUA_META, vazioDoEstado } from './textosDeEstado'

/** Meta em branco ('sua-meta') ou com alvo e o percentual atingido, ambos calculados pelo banco. */
export type Meta = 'sua-meta' | { alvo: number; atingido: number | null }

interface Propriedades {
  /** Código do catálogo: `Pnn.E.yy` ou `Pnn.Fx.Iyy`. */
  codigo: string
  rotulo: string
  valor: number | null
  formato: Formato
  /** O que o número mede, em uma frase. */
  legenda?: string
  comparacao?: DadosDaComparacao
  /** Ticket e margem sempre com a mediana ao lado. */
  mediana?: number | null
  meta?: Meta
  origem?: Origem
  estado: EstadoDoDado
  /** Abre o detalhe (a `Gaveta`). Sem ela o cartão não é clicável. */
  aoAbrir?: () => void
  tamanho?: 'destaque' | 'padrao'
  icone?: NomeDoIcone
  /** Minigráfico à direita (a `Tendencia`). Só aparece com valor. */
  miniatura?: ReactNode
  /** Gráfico largo no pé do cartão. Só aparece com valor. */
  grafico?: ReactNode
  /** Forma do gráfico que o cartão vai ter: enquanto não há número, ela aparece em traço fantasma. */
  silhueta?: TipoDeSilhueta
  /** Sistema de onde o número vai vir ("virá de Fast"). Só aparece enquanto não há fonte ligada. */
  fontePrevista?: string | null
  /** Valores do modo de exemplo: o cartão leva a marca "exemplo". */
  deExemplo?: boolean
  className?: string
}

export function Valor({ texto }: { texto: string }) {
  const { prefixo, numero, unidade } = partesDoValor(texto)
  return (
    <p className="numero flex w-max min-w-0 max-w-full flex-wrap items-baseline gap-x-1 text-numero-grande font-semibold text-texto">
      {prefixo && <span className="text-subtitulo font-normal text-suave">{prefixo}</span>}
      <span data-valor>{numero}</span>
      {unidade && <span className="text-subtitulo font-normal text-suave">{unidade}</span>}
    </p>
  )
}

/** Estados em que o cartão guarda o lugar do gráfico: há o que esperar. Erro e falta de acesso não desenham nada. */
const COM_LUGAR_RESERVADO = new Set(['sem-dado', 'aguardando-implantacao', 'historico-em-formacao'])

const COM_SELO = new Set(['aguardando-implantacao', 'historico-em-formacao'])

/** Em janela baixa (até 900 px) o cartão encolhe para a segunda fileira caber na dobra. */
const BAIXA_ANEL = '[@media(max-height:900px)]:h-28 [@media(max-height:900px)]:w-28'

/** Tamanho da silhueta de cada forma, no cartão de gráfico da primeira linha e nos demais. */
function classeDaSilhueta(silhueta: TipoDeSilhueta, grande: boolean): string {
  if (silhueta === 'anel' || silhueta === 'rosca') return grande ? `h-40 w-40 ${BAIXA_ANEL}` : 'h-28 w-28'
  if (silhueta === 'medidor') return grande ? 'h-[7.5rem] w-52 [@media(max-height:900px)]:h-[4.5rem] [@media(max-height:900px)]:w-32' : 'h-24 w-40'
  if (silhueta === 'barra-meta') return 'h-8 w-full'
  return 'min-h-0 w-full flex-1'
}

/**
 * O cartão dos números de entrada: título em cima, o número grande com a unidade pequena, a meta ao lado
 * e o gráfico ocupando o resto do cartão. Sem dado mostra a silhueta do gráfico em traço fantasma:
 * nunca zero, nunca some.
 */
export function CartaoNumero({
  codigo,
  rotulo,
  valor,
  formato,
  legenda,
  comparacao,
  mediana,
  meta,
  origem,
  estado,
  aoAbrir,
  tamanho = 'padrao',
  icone = 'atividade',
  miniatura,
  grafico,
  silhueta,
  fontePrevista,
  deExemplo = false,
  className = '',
}: Propriedades) {
  const vazio = vazioDoEstado(valor === null && estado === 'ok' ? 'sem-dado' : estado)
  const temValor = vazio === null && valor !== null
  const grande = tamanho === 'destaque'
  const reservado = !temValor && silhueta !== undefined && vazio !== null && COM_LUGAR_RESERVADO.has(vazio)
  const redondo = silhueta === 'anel' || silhueta === 'rosca' || silhueta === 'medidor'

  return (
    <Superficie
      como="article"
      respiro="normal"
      data-cartao-numero
      data-codigo={codigo}
      data-estado={temValor ? 'ok' : vazio}
      data-tamanho={tamanho}
      className={`relative flex min-w-0 flex-col ${className}`.trim()}
    >
      {/* A largura que conta é a do cartão, não a da janela: estreito, o minigráfico desce para baixo do texto. */}
      <div data-cabecalho className="flex flex-wrap items-start gap-x-3 gap-y-2 [container-type:inline-size]">
        {!grande && <ChipDeIcone icone={icone} tamanho="medio" className="shrink-0" />}
        <div className="flex min-h-11 min-w-0 flex-1 items-start">
          <h3 className="text-subtitulo font-semibold text-texto">
            {aoAbrir ? (
              <button
                type="button"
                onClick={aoAbrir}
                className="block rounded-bolha text-left after:absolute after:inset-0 after:rounded-cartao"
              >
                <span data-rotulo title={rotulo} className="line-clamp-2 [overflow-wrap:anywhere]">
                  {rotulo}
                </span>
                <span className="sr-only"> — abrir o detalhe</span>
              </button>
            ) : (
              <span data-rotulo title={rotulo} className="line-clamp-2 [overflow-wrap:anywhere]">
                {rotulo}
              </span>
            )}
          </h3>
        </div>
        {temValor && miniatura && (
          <div
            data-miniatura
            className="shrink-0 basis-full [@container(min-width:19rem)]:basis-auto [@container(min-width:19rem)]:self-center"
          >
            <div className="w-24">{miniatura}</div>
          </div>
        )}
      </div>

      {temValor ? (
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 pt-3">
          <div className="flex min-w-min flex-1 basis-0 flex-col gap-2">
            <Valor texto={formatar(valor, formato)} />
            {mediana != null && (
              <p className="text-legenda text-suave">
                mediana <span className="numero font-medium text-texto">{formatar(mediana, formato)}</span>
              </p>
            )}
            {comparacao && <Comparacao {...comparacao} />}
          </div>
          {meta && (
            <div className="flex shrink-0 items-stretch gap-4 [@media(max-height:900px)]:basis-full">
              <span aria-hidden="true" className="w-px bg-borda [@media(max-height:900px)]:hidden" />
              <p data-meta className="flex flex-col gap-1 text-legenda text-suave [@media(max-height:900px)]:flex-row [@media(max-height:900px)]:flex-wrap [@media(max-height:900px)]:items-baseline [@media(max-height:900px)]:gap-x-2">
                <span>Meta</span>
                {meta === 'sua-meta' ? (
                  <span className="font-semibold text-cinza-texto">{SUA_META}</span>
                ) : (
                  <>
                    <span className="numero text-numero font-semibold leading-none text-texto [@media(max-height:900px)]:text-corpo">{formatar(meta.alvo, formato)}</span>
                    {meta.atingido !== null && <span className="numero">{percentual(meta.atingido, 0)} atingido</span>}
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="pt-3">
          <EstadoVazio tipo={vazio ?? 'sem-dado'} tamanho={reservado ? 'marca' : 'cartao'} />
        </div>
      )}

      {/* Não encolhe (encolhida, a última linha saía cortada ao meio). Em janela baixa, com valor, a frase sai do cartão. */}
      {legenda && (!temValor || grande) && (
        <p className={`shrink-0 pt-2 text-legenda leading-snug text-suave ${temValor ? 'line-clamp-2 [@media(max-height:900px)]:hidden' : reservado ? 'line-clamp-3' : ''}`.trim()}>{legenda}</p>
      )}

      {/* O gráfico ocupa o que sobra do cartão. */}
      {temValor && grafico && (
        <div data-grafico className={`flex flex-1 flex-col justify-end pt-4 [@media(max-height:900px)]:pt-2 ${grande ? 'min-h-20' : 'min-h-16'}`}>
          {grafico}
        </div>
      )}

      {reservado && silhueta && (
        <div
          data-lugar-reservado
          className={`flex flex-1 flex-col gap-3 pt-4 [@media(max-height:900px)]:pt-2 ${redondo ? 'items-center justify-center' : 'justify-end'} ${grande ? 'min-h-16' : 'min-h-12'}`}
        >
          {/* A barra contra a meta vem com a linha do período por cima. */}
          {silhueta === 'barra-meta' && <Silhueta tipo="linha" className="min-h-0 w-full flex-1" />}
          <Silhueta tipo={silhueta} className={classeDaSilhueta(silhueta, grande)} />
        </div>
      )}

      <div className={`mt-4 flex items-center justify-between gap-3 border-t border-borda pt-3 [@media(max-height:900px)]:mt-2 [@media(max-height:900px)]:pt-2 ${(temValor && grafico) || reservado ? '' : 'mt-auto'}`}>
        {/* Sem leitura (carregando, erro, sem acesso ou sem dado) nada se afirma sobre a fonte. */}
        {temValor || COM_SELO.has(vazio ?? '') ? <SeloOrigem {...origem} prevista={fontePrevista} className="min-w-0" /> : <span />}
        {deExemplo && temValor && <MarcaDeExemplo />}
      </div>
    </Superficie>
  )
}

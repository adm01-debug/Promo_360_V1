import type { ReactNode } from 'react'
import { ChipDeIcone } from './ChipDeIcone'
import { Comparacao, type DadosDaComparacao } from './Comparacao'
import { EstadoVazio } from './EstadoVazio'
import { Icone } from './Icone'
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

function Valor({ texto, grande }: { texto: string; grande: boolean }) {
  const { prefixo, numero, unidade } = partesDoValor(texto)
  return (
    <p className={`numero flex min-w-0 flex-wrap items-baseline gap-x-1.5 font-semibold text-texto ${grande ? 'text-numero-grande' : 'text-numero'}`}>
      {prefixo && <span className="text-corpo font-medium text-suave">{prefixo}</span>}
      <span data-valor>{numero}</span>
      {unidade && <span className="text-corpo font-medium text-suave">{unidade}</span>}
    </p>
  )
}

/** Estados em que o cartão guarda o lugar do gráfico: há o que esperar. Erro e falta de acesso não desenham nada. */
const COM_LUGAR_RESERVADO = new Set(['sem-dado', 'aguardando-implantacao', 'historico-em-formacao'])

/** O cartão dos números de entrada. Sem dado mostra a silhueta do gráfico em traço fantasma: nunca zero, nunca some. */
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

  return (
    <Superficie
      como="article"
      data-cartao-numero
      data-codigo={codigo}
      data-estado={temValor ? 'ok' : vazio}
      className={`relative flex min-w-0 flex-col gap-4 ${
        aoAbrir ? 'transition-shadow focus-within:shadow-sombra-2 hover:shadow-sombra-2' : ''
      } ${className}`.trim()}
    >
      {/* A largura que conta é a do cartão, não a da janela: estreito, o minigráfico desce para baixo do texto. */}
      <div data-cabecalho className="flex flex-wrap items-start gap-3 [container-type:inline-size]">
        <ChipDeIcone icone={icone} tamanho={grande ? 'grande' : 'medio'} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className={`font-medium text-suave ${grande ? 'text-corpo' : 'text-legenda'}`}>
            {aoAbrir ? (
              <button
                type="button"
                onClick={aoAbrir}
                className="block rounded-sm text-left after:absolute after:inset-0 after:rounded-cartao"
              >
                <span data-rotulo title={rotulo} className="line-clamp-2">
                  {rotulo}
                </span>
                <span className="sr-only"> — abrir o detalhe</span>
              </button>
            ) : (
              <span data-rotulo title={rotulo} className="line-clamp-2">
                {rotulo}
              </span>
            )}
          </h3>
          {temValor ? (
            <>
              <Valor texto={formatar(valor, formato)} grande={grande} />
              {mediana != null && (
                <p className="text-legenda text-suave">
                  mediana <span className="numero font-medium text-texto">{formatar(mediana, formato)}</span>
                </p>
              )}
              {comparacao && <Comparacao {...comparacao} />}
            </>
          ) : (
            <EstadoVazio tipo={vazio ?? 'sem-dado'} tamanho={reservado ? 'marca' : 'cartao'} />
          )}
          {legenda && !temValor && <p className={`text-legenda text-suave ${reservado ? 'line-clamp-3' : ''}`}>{legenda}</p>}
        </div>
        {temValor && miniatura && (
          <div
            data-miniatura
            className="shrink-0 basis-full pl-[3.25rem] [@container(min-width:19rem)]:basis-auto [@container(min-width:19rem)]:self-center [@container(min-width:19rem)]:pl-0"
          >
            <div className="w-24">{miniatura}</div>
          </div>
        )}
      </div>

      {legenda && temValor && <p className="line-clamp-2 text-legenda text-suave">{legenda}</p>}

      {temValor && grafico && (
        <div data-grafico className="mt-auto">
          {grafico}
        </div>
      )}

      {reservado && silhueta && (
        <div data-lugar-reservado className={`flex flex-col items-center justify-end gap-4 ${grande ? 'min-h-40 flex-1' : 'mt-auto min-h-16'}`}>
          {/* No cartão grande a barra contra a meta vem com a linha do período por cima. */}
          {grande && silhueta === 'barra-meta' && <Silhueta tipo="linha" className="min-h-24 w-full flex-1" />}
          <Silhueta
            tipo={silhueta}
            className={
              silhueta === 'anel' || silhueta === 'rosca'
                ? grande
                  ? 'h-40 w-40'
                  : 'h-16 w-16'
                : silhueta === 'medidor'
                  ? grande
                    ? 'h-32 w-56'
                    : 'h-16 w-28'
                  : silhueta === 'barra-meta'
                    ? 'h-10 w-full'
                    : grande
                      ? 'max-h-56 min-h-32 w-full flex-1'
                      : 'h-16 w-full'
            }
          />
        </div>
      )}

      {temValor && meta && (
        <p data-meta className="flex flex-wrap items-center gap-x-2 text-legenda text-suave">
          <Icone nome="meta" tamanho={16} />
          <span>Meta</span>
          {meta === 'sua-meta' ? (
            <span className="font-semibold text-cinza-texto">{SUA_META}</span>
          ) : (
            <>
              <span className="numero font-medium text-texto">{formatar(meta.alvo, formato)}</span>
              {meta.atingido !== null && <span className="numero">· {percentual(meta.atingido, 0)} atingido</span>}
            </>
          )}
        </p>
      )}

      <div className={`flex items-center justify-between gap-3 border-t border-borda pt-3 ${(temValor && grafico) || reservado ? '' : 'mt-auto'}`}>
        <SeloOrigem {...origem} prevista={fontePrevista} className="min-w-0" />
        {deExemplo && temValor && <MarcaDeExemplo />}
      </div>
    </Superficie>
  )
}

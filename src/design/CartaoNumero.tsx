import type { ReactNode } from 'react'
import { Comparacao, type DadosDaComparacao } from './Comparacao'
import { EstadoVazio } from './EstadoVazio'
import { Icone } from './Icone'
import type { NomeDoIcone } from './icones'
import type { EstadoDoDado } from './estado'
import { formatar, partesDoValor, percentual, type Formato } from './formato'
import { SeloOrigem, type Origem } from './SeloOrigem'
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

/** O cartão dos números de entrada. Sem dado fica esmaecido, em cinza: nunca zero, nunca some. */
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
}: Propriedades) {
  const vazio = vazioDoEstado(valor === null && estado === 'ok' ? 'sem-dado' : estado)
  const temValor = vazio === null && valor !== null
  const grande = tamanho === 'destaque'

  return (
    <Superficie
      como="article"
      data-cartao-numero
      data-codigo={codigo}
      data-estado={temValor ? 'ok' : vazio}
      className={`relative flex min-w-0 flex-col gap-4 ${grande ? 'sm:col-span-2' : ''} ${
        aoAbrir ? 'transition-shadow focus-within:shadow-sombra-2 hover:shadow-sombra-2' : ''
      }`}
    >
      {/* A largura que conta é a do cartão, não a da janela: estreito, o minigráfico desce para baixo do texto. */}
      <div data-cabecalho className="flex flex-wrap items-start gap-3 [container-type:inline-size]">
        <span
          aria-hidden="true"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-pilula border ${
            temValor ? 'border-destaque/40 bg-destaque-suave text-destaque-texto' : 'border-borda bg-cinza-fundo text-cinza-texto'
          }`}
        >
          <Icone nome={icone} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-legenda font-medium text-suave">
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
            <EstadoVazio tipo={vazio ?? 'sem-dado'} tamanho="cartao" />
          )}
          {legenda && <p className="text-legenda text-suave">{legenda}</p>}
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

      <SeloOrigem {...origem} className="mt-auto border-t border-borda pt-3" />
    </Superficie>
  )
}

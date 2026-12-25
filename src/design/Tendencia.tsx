import { useId } from 'react'
import { EstadoVazio } from './EstadoVazio'
import { dia, formatar, type Formato, type Sentido } from './formato'
import { caminhoDaAreaSuave, caminhoSuave, trechos, type Ponto, type PontoNaTela } from './graficos/geometria'
import { temaDosGraficos } from './graficos/tema'
import { SEM_DADO } from './textosDeEstado'
import { useTema, useVidro } from './useAparencia'

interface Propriedades {
  pontos: readonly Ponto[]
  /** O que a série mede; entra no texto alternativo. */
  rotulo: string
  sentido?: Sentido
  /** Com menos pontos com valor que isto, mostra "histórico em formação". */
  minimoDePontos?: number
  variante?: 'linha' | 'barras'
  formato?: Formato
  /** Proporção do desenho quando ele não preenche o lugar (largura × altura). */
  largura?: number
  altura?: number
  /** Ocupa o lugar inteiro onde está (que precisa ser `relative` e ter altura); sem isto, guarda a proporção. */
  preencher?: boolean
  /** Grade pontilhada ao fundo. */
  grade?: boolean
  /** Rótulo flutuante com o valor do ponto mais recente. */
  bolha?: boolean
}

const LEITURA_DO_SENTIDO: Record<Sentido, string> = {
  'maior-melhor': 'quanto maior, melhor',
  'menor-melhor': 'quanto menor, melhor',
  neutro: '',
}

/** Até este tanto de pontos a linha mostra todos; acima, só o mais recente. */
const MAXIMO_DE_PONTOS_MARCADOS = 12

/**
 * Gráfico de série, próprio: linha suave com pontos e área em degradê, ou barras de topo arredondado.
 * Buraco na série aparece como falha; nada é interpolado. A caixa é em percentual, para o desenho
 * esticar junto com o cartão sem deformar ponto nem barra.
 */
export function Tendencia({
  pontos,
  rotulo,
  sentido = 'neutro',
  minimoDePontos = 2,
  variante = 'linha',
  formato = 'inteiro',
  largura = 120,
  altura = 44,
  preencher = false,
  grade = false,
  bolha = false,
}: Propriedades) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const visual = temaDosGraficos(useTema())
  const brilho = useVidro() === 'ligado'
  const comValor = pontos.filter((p) => p.valor !== null && Number.isFinite(p.valor))

  if (comValor.length < Math.max(minimoDePontos, 1)) {
    return <EstadoVazio tipo="historico-em-formacao" tamanho="cartao" />
  }

  const primeiro = comValor[0]
  const ultimo = comValor[comValor.length - 1]
  const descricao = [
    `${rotulo}: de ${formatar(primeiro?.valor, formato)} em ${dia(primeiro?.data)} a ${formatar(ultimo?.valor, formato)} em ${dia(ultimo?.data)}`,
    `${comValor.length} pontos`,
    comValor.length < pontos.length ? `${pontos.length - comValor.length} ${SEM_DADO}` : '',
    LEITURA_DO_SENTIDO[sentido],
  ]
    .filter(Boolean)
    .join('; ')

  // Posição de cada ponto em percentual da caixa. O rótulo flutuante pede folga no alto.
  const valores = comValor.map((p) => p.valor as number)
  const minimo = Math.min(...valores)
  const maximo = Math.max(...valores)
  // Desenho que preenche o lugar guarda a faixa do rótulo em pixels (abaixo); em percentual, num gráfico
  // baixo ele saía por cima e encostava na legenda.
  const alto = bolha && !preencher ? 26 : 8
  const baixo = 8
  const lado = variante === 'barras' ? 0 : 3
  const daBase = variante === 'barras' && minimo >= 0
  const naTela: (PontoNaTela | null)[] = pontos.map((ponto, indice) => {
    if (ponto.valor === null || !Number.isFinite(ponto.valor)) return null
    const faixa = daBase ? maximo : maximo - minimo
    const proporcao = faixa === 0 ? 0.5 : (ponto.valor - (daBase ? 0 : minimo)) / faixa
    return {
      x: pontos.length > 1 ? lado + ((100 - lado * 2) * indice) / (pontos.length - 1) : 50,
      y: 100 - (daBase ? 0 : baixo) - proporcao * (100 - alto - (daBase ? 0 : baixo)),
      indice,
    }
  })
  const emFoco = naTela.reduce<PontoNaTela | null>((achado, ponto) => ponto ?? achado, null)
  const degrade = `p360-degrade-${id}`
  const marcarTodos = comValor.length <= MAXIMO_DE_PONTOS_MARCADOS
  const grande = preencher || altura >= 90
  const grupos = trechos(naTela)

  return (
    <div
      role="img"
      aria-label={descricao}
      title={descricao}
      data-tendencia={variante}
      className={`text-destaque ${preencher ? `absolute inset-x-0 bottom-0 ${bolha ? 'top-9' : 'top-0'}` : 'relative w-full'}`}
      style={preencher ? undefined : { aspectRatio: `${largura} / ${altura}` }}
    >
      {grade && (
        <div aria-hidden="true" data-grade className="absolute inset-0 flex flex-col justify-between">
          <span className="linha-da-grade" />
          <span className="linha-da-grade" />
          <span className="linha-da-grade" />
          <span className="linha-da-grade" />
        </div>
      )}

      {variante === 'barras' ? (
        <div aria-hidden="true" className="absolute inset-0 flex items-end">
          {naTela.map((ponto, indice) => (
            <div key={indice} className="flex h-full min-w-0 flex-1 items-end justify-center px-px">
              {ponto && (
                <span
                  data-barra
                  data-em-foco={ponto.indice === emFoco?.indice ? '' : undefined}
                  className="barra-de-serie w-full max-w-[18px]"
                  style={{ height: `${Math.max(100 - ponto.y, 4)}%`, minHeight: 4 }}
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        <>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <linearGradient id={degrade} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity={visual.areaOpacidade} />
                <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            {grupos.map((trecho) => {
              const inicio = trecho[0]
              if (!inicio || trecho.length === 1) return null
              return (
                <g key={inicio.indice}>
                  <path d={caminhoDaAreaSuave(trecho, 100)} fill={`url(#${degrade})`} fillOpacity={0.6} stroke="none" />
                  <path
                    data-traco
                    d={caminhoSuave(trecho)}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={visual.larguraDaLinha}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className={brilho ? 'grafico-brilho' : undefined}
                  />
                </g>
              )
            })}
          </svg>
          {/* Os pontos ficam fora do SVG esticado, para continuarem redondos. */}
          <div aria-hidden="true" className="absolute inset-0">
            {grupos.flatMap((trecho) =>
              trecho.map((ponto) => {
                const solto = trecho.length === 1
                const ultimoPonto = ponto.indice === emFoco?.indice
                if (!solto && !ultimoPonto && !(marcarTodos && grande)) return null
                const miolo = ultimoPonto && grande ? 11 : grande ? 8 : 5
                const aura = ultimoPonto && grande ? 20 : grande ? 15 : ultimoPonto ? 11 : 0
                return (
                  <span
                    key={ponto.indice}
                    data-ponto={ultimoPonto ? 'em-foco' : ''}
                    data-ponto-solto={solto ? '' : undefined}
                    className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pilula"
                    style={{ left: `${ponto.x}%`, top: `${ponto.y}%`, width: aura || miolo, height: aura || miolo, background: aura ? 'var(--destaque-translucido)' : undefined }}
                  >
                    <span className="rounded-pilula bg-destaque" style={{ width: miolo, height: miolo }} />
                  </span>
                )
              }),
            )}
          </div>
        </>
      )}

      {bolha && emFoco && (
        <div
          aria-hidden="true"
          data-bolha
          className="absolute z-base -translate-x-1/2"
          style={{ left: `clamp(2.25rem, ${variante === 'barras' ? ((emFoco.indice + 0.5) / pontos.length) * 100 : emFoco.x}%, calc(100% - 2.25rem))`, bottom: `calc(${100 - emFoco.y}% + 12px)` }}
        >
          <div className="bolha numero">{formatar(ultimo?.valor, formato)}</div>
        </div>
      )}
    </div>
  )
}

import { useId } from 'react'
import { EstadoVazio } from './EstadoVazio'
import { dia, formatar, type Formato, type Sentido } from './formato'
import { caminhoDaArea, caminhoDaLinha, posicoes, trechos, type Ponto } from './graficos/geometria'
import { temaDosGraficos } from './graficos/tema'
import { SEM_DADO } from './textosDeEstado'
import { useTema } from './useAparencia'

interface Propriedades {
  pontos: readonly Ponto[]
  /** O que a série mede; entra no texto alternativo. */
  rotulo: string
  sentido?: Sentido
  /** Com menos pontos com valor que isto, mostra "histórico em formação". */
  minimoDePontos?: number
  variante?: 'linha' | 'barras'
  formato?: Formato
  largura?: number
  altura?: number
}

const LEITURA_DO_SENTIDO: Record<Sentido, string> = {
  'maior-melhor': 'quanto maior, melhor',
  'menor-melhor': 'quanto menor, melhor',
  neutro: '',
}

/** Minigráfico em SVG próprio. Buraco na série aparece como falha; nada é interpolado. */
export function Tendencia({
  pontos,
  rotulo,
  sentido = 'neutro',
  minimoDePontos = 2,
  variante = 'linha',
  formato = 'inteiro',
  largura = 120,
  altura = 44,
}: Propriedades) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const visual = temaDosGraficos(useTema())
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

  const naTela = posicoes(pontos, largura, altura)
  const indiceDoUltimo = naTela.reduce((achado, ponto) => (ponto ? ponto.indice : achado), -1)
  const degrade = `p360-degrade-${id}`

  return (
    <svg
      role="img"
      aria-label={descricao}
      data-tendencia={variante}
      viewBox={`0 0 ${largura} ${altura}`}
      className="block h-auto w-full overflow-visible text-destaque"
    >
      <title>{descricao}</title>
      <defs>
        <linearGradient id={degrade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity={variante === 'barras' ? 1 : visual.areaOpacidade} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={variante === 'barras' ? 0.15 : 0} />
        </linearGradient>
      </defs>

      {variante === 'barras'
        ? naTela.map((ponto) => {
            if (!ponto) return null
            const espessura = Math.max((largura / pontos.length) * 0.56, 2)
            const emFoco = ponto.indice === indiceDoUltimo
            return (
              <rect
                key={ponto.indice}
                data-barra
                x={ponto.x - espessura / 2}
                y={Math.min(ponto.y, altura - 4)}
                width={espessura}
                height={Math.max(altura - Math.min(ponto.y, altura - 4), 4)}
                rx={espessura / 2}
                fill={`url(#${degrade})`}
                opacity={emFoco ? 1 : visual.barraOpacidade}
              />
            )
          })
        : trechos(naTela).map((trecho) => {
            const inicio = trecho[0]
            if (!inicio) return null
            if (trecho.length === 1) {
              return <circle key={inicio.indice} data-ponto-solto cx={inicio.x} cy={inicio.y} r={2.5} fill="currentColor" />
            }
            return (
              <g key={inicio.indice}>
                <path d={caminhoDaArea(trecho, altura)} fill={`url(#${degrade})`} stroke="none" />
                <path
                  data-traco
                  d={caminhoDaLinha(trecho)}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={visual.larguraDaLinha}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={visual.brilho ? 'grafico-brilho' : undefined}
                />
              </g>
            )
          })}
    </svg>
  )
}

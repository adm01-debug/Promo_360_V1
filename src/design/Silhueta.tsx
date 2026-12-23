import { caminhoDaAreaSuave, caminhoSuave } from './graficos/geometria'

/** A forma do gráfico que o lugar vai ter quando a fonte for ligada. */
export type TipoDeSilhueta = 'barras' | 'linha' | 'anel' | 'medidor' | 'rosca' | 'barra-meta'

interface Propriedades {
  tipo: TipoDeSilhueta
  /** `faixa` ocupa a largura toda (rodapé do cartão); `selo` é o quadrado ao lado do texto. */
  formato?: 'faixa' | 'selo'
  className?: string
}

/** Contorno do traço fantasma nos desenhos em SVG. */
const TRACO = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeDasharray: '3 4',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
} as const

/** Alturas e pontos fixos do desenho: é só a forma, igual em todo cartão — não vem de dado nenhum. */
const BARRAS = [0.5, 0.66, 0.58, 0.74, 0.62, 0.82, 0.7, 0.9, 0.76]
const LINHA = [
  [3, 74],
  [19, 60],
  [35, 68],
  [51, 52],
  [67, 56],
  [83, 38],
  [97, 24],
].map(([x, y], indice) => ({ x: x ?? 0, y: y ?? 0, indice }))

/** Raios dos três anéis e da rosca: os mesmos dos gráficos com valor (`Anel` e `Rosca`). */
const ANEIS = [74, 57, 40] as const

function Grade() {
  return (
    <span className="absolute inset-0 flex flex-col justify-between">
      <span className="linha-da-grade" />
      <span className="linha-da-grade" />
      <span className="linha-da-grade" />
      <span className="linha-da-grade" />
    </span>
  )
}

/**
 * Silhueta do gráfico em traço fantasma: a mesma construção do gráfico com valor (anel de traço grosso,
 * rosca, barras de topo arredondado, linha com pontos sobre a grade pontilhada), só que na cor da trilha
 * e com o contorno pontilhado — sem valor, sem eixo e sem número.
 * É só decoração (`aria-hidden`): quem diz o estado é o texto ao lado ("aguardando implantação").
 */
export function Silhueta({ tipo, formato = 'faixa', className = '' }: Propriedades) {
  const comum = { 'aria-hidden': true, 'data-silhueta': tipo, 'data-formato': formato } as const

  if (tipo === 'barras') {
    return (
      <span {...comum} className={`relative block text-suave/60 ${className}`.trim()}>
        <Grade />
        <span className="absolute inset-0 flex items-end justify-between px-1.5">
          {BARRAS.map((altura, i) => (
            <span
              key={i}
              className="w-[18px] max-w-[9%] rounded-pilula border border-dashed border-current bg-trilha"
              style={{ height: `${altura * 100}%` }}
            />
          ))}
        </span>
      </span>
    )
  }

  if (tipo === 'linha') {
    return (
      <span {...comum} className={`relative block text-suave/60 ${className}`.trim()}>
        <Grade />
        <svg focusable="false" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <path d={caminhoDaAreaSuave(LINHA, 100)} stroke="none" fill="currentColor" className="text-trilha" fillOpacity={0.55} />
          <path d={caminhoSuave(LINHA)} {...TRACO} strokeWidth={1.5} />
        </svg>
        {LINHA.map((ponto) => (
          <span
            key={ponto.indice}
            className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-pilula border border-dashed border-current bg-trilha"
            style={{ left: `${ponto.x}%`, top: `${ponto.y}%` }}
          />
        ))}
      </span>
    )
  }

  if (tipo === 'barra-meta') {
    return (
      <span {...comum} className={`relative flex items-center text-suave/60 ${className}`.trim()}>
        <span className="relative h-4 w-full rounded-pilula border border-dashed border-current bg-trilha">
          <span className="absolute inset-y-0 left-[40%] border-l border-dashed border-current" />
          <span className="absolute inset-y-0 left-[62%] border-l border-dashed border-current" />
        </span>
        <span className="absolute inset-y-0 left-[84%] w-0.5 rounded-pilula bg-current" />
      </span>
    )
  }

  if (tipo === 'medidor') {
    return (
      <svg {...comum} focusable="false" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid meet" className={`block text-suave/60 ${className}`.trim()}>
        <path d="M6 82 A74 74 0 0 1 154 82" fill="none" stroke="currentColor" className="text-trilha" strokeWidth={12} strokeLinecap="round" />
        <path d="M6 82 A74 74 0 0 1 154 82" {...TRACO} />
        <path d="M80 82 L80 30" {...TRACO} strokeDasharray="1 4" />
        <circle cx={80} cy={82} r={4} {...TRACO} strokeDasharray="0" />
      </svg>
    )
  }

  if (tipo === 'rosca') {
    return (
      <svg {...comum} focusable="false" viewBox="0 0 190 190" preserveAspectRatio="xMidYMid meet" className={`block text-suave/60 ${className}`.trim()}>
        <circle cx={95} cy={95} r={76} fill="none" stroke="currentColor" className="text-trilha" strokeWidth={38} />
        <circle cx={95} cy={95} r={94.4} {...TRACO} />
        <circle cx={95} cy={95} r={57.6} {...TRACO} />
        <path d="M95 0.6 V37.4 M176.7 142.2 L144.8 123.8 M13.3 142.2 L45.2 123.8" {...TRACO} />
      </svg>
    )
  }

  return (
    <svg {...comum} focusable="false" viewBox="0 0 160 160" preserveAspectRatio="xMidYMid meet" className={`block text-suave/60 ${className}`.trim()}>
      {ANEIS.map((raio) => (
        <g key={raio}>
          <circle cx={80} cy={80} r={raio} fill="none" stroke="currentColor" className="text-trilha" strokeWidth={12} />
          <circle cx={80} cy={80} r={raio} {...TRACO} />
        </g>
      ))}
    </svg>
  )
}

/** Traço parado no lugar de um texto ou número que ainda não existe. Não pisca. */
export function TracoFantasma({ largura = '4rem', alto = false }: { largura?: string; alto?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-traco-fantasma
      style={{ width: largura }}
      className={`inline-block max-w-full rounded-pilula bg-suave/[0.14] align-middle ${alto ? 'h-5' : 'h-2.5'}`}
    />
  )
}

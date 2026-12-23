import type { ReactNode } from 'react'
import { tracoDoArco } from './graficos/geometria'
import { useVidro } from './useAparencia'

interface Propriedades {
  /** Parte preenchida, de 0 a 1 (já calculada por quem tem o dado). */
  proporcao: number
  /** O que o anel mostra, com o valor em texto: é o texto alternativo. */
  rotulo: string
  /** Segundo anel, por dentro (opcional). */
  interna?: number
  /** Terceiro anel, o mais de dentro (opcional; só com o segundo). */
  nucleo?: number
  tamanho?: number
  /** Espessura do traço, na escala de 160 do desenho (a referência usa 12). */
  espessura?: number
  /** Conteúdo do centro (o número em texto). */
  children?: ReactNode
  /** Meia-lua (medidor) no lugar do anel fechado. */
  forma?: 'anel' | 'medidor'
}

/** Raios dos três anéis concêntricos na caixa de 160: de fora para dentro. */
const RAIOS = [74, 57, 40] as const
const CORES = ['text-destaque', 'text-destaque-medio', 'text-destaque-lima'] as const

/**
 * Anel de atividade (ou medidor em meia-lua): traço grosso, ponta arredondada, trilha discreta e,
 * no escuro, brilho na cor de destaque. SVG próprio.
 */
export function Anel({ proporcao, rotulo, interna, nucleo, tamanho = 96, espessura = 12, children, forma = 'anel' }: Propriedades) {
  const brilho = useVidro() === 'ligado'
  const meia = forma === 'medidor'
  // No medidor o traço cobre só a metade de cima do círculo.
  const fracao = meia ? 0.5 : 1
  const partes = meia ? [proporcao] : [proporcao, interna, interna === undefined ? undefined : nucleo]
  const giro = meia ? 'rotate(180 80 80)' : 'rotate(-90 80 80)'

  return (
    <div
      data-anel={forma}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: tamanho, height: meia ? tamanho * 0.56 : tamanho }}
    >
      <svg role="img" aria-label={rotulo} viewBox={meia ? '0 0 160 90' : '0 0 160 160'} className="h-full w-full overflow-visible">
        <title>{rotulo}</title>
        <g transform={giro} fill="none" strokeLinecap="round" strokeWidth={espessura}>
          {partes.map((parte, i) => {
            const raio = RAIOS[i] ?? 74
            if (parte === undefined) return null
            return (
              <g key={raio}>
                <circle
                  data-trilha
                  cx={80}
                  cy={80}
                  r={raio}
                  stroke="currentColor"
                  className="text-trilha-fraca"
                  strokeDasharray={meia ? tracoDoArco(raio, 1, fracao) : undefined}
                />
                <circle
                  data-arco
                  cx={80}
                  cy={80}
                  r={raio}
                  stroke="currentColor"
                  className={`${CORES[i] ?? CORES[0]} ${brilho ? 'grafico-brilho' : ''}`.trim()}
                  strokeDasharray={tracoDoArco(raio, parte, fracao)}
                />
              </g>
            )
          })}
        </g>
      </svg>
      {children && (
        <div className={`pointer-events-none absolute inset-x-0 flex flex-col items-center ${meia ? 'bottom-0' : 'top-1/2 -translate-y-1/2'}`}>
          {children}
        </div>
      )}
    </div>
  )
}

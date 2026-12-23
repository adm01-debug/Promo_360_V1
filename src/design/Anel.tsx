import type { ReactNode } from 'react'
import { useVidro } from './useAparencia'

interface Propriedades {
  /** Parte preenchida, de 0 a 1 (já calculada por quem tem o dado). */
  proporcao: number
  /** O que o anel mostra, com o valor em texto: é o texto alternativo. */
  rotulo: string
  /** Segundo anel, por dentro (opcional). */
  interna?: number
  tamanho?: number
  espessura?: number
  /** Conteúdo do centro (o número em texto). */
  children?: ReactNode
  /** Meia-lua (medidor) no lugar do anel fechado. */
  forma?: 'anel' | 'medidor'
}

const limitar = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0))

/** Anel (ou medidor em meia-lua) de traço grosso e ponta arredondada. SVG próprio. */
export function Anel({ proporcao, rotulo, interna, tamanho = 96, espessura = 10, children, forma = 'anel' }: Propriedades) {
  const brilho = useVidro() === 'ligado'
  const raio = 50 - espessura / 2 - 1
  const meia = forma === 'medidor'
  // No medidor o traço cobre só a metade de cima do círculo.
  const volta = 2 * Math.PI * raio * (meia ? 0.5 : 1)
  const traco = (r: number, parte: number, total: number) => `${(limitar(parte) * total).toFixed(2)} ${(2 * Math.PI * r).toFixed(2)}`
  const raioInterno = raio - espessura - 3
  const giro = meia ? 'rotate(180 50 50)' : 'rotate(-90 50 50)'

  return (
    <div
      data-anel={forma}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: tamanho, height: meia ? tamanho * 0.56 : tamanho }}
    >
      <svg
        role="img"
        aria-label={rotulo}
        viewBox={meia ? '0 0 100 56' : '0 0 100 100'}
        className={`h-full w-full text-destaque ${brilho ? 'grafico-brilho' : ''}`.trim()}
      >
        <title>{rotulo}</title>
        <g transform={giro} fill="none" strokeLinecap="round">
          <circle
            cx={50}
            cy={50}
            r={raio}
            stroke="currentColor"
            className="text-suave/20"
            strokeWidth={espessura}
            strokeDasharray={meia ? `${volta.toFixed(2)} ${(2 * Math.PI * raio).toFixed(2)}` : undefined}
          />
          <circle cx={50} cy={50} r={raio} stroke="currentColor" strokeWidth={espessura} strokeDasharray={traco(raio, proporcao, volta)} />
          {interna !== undefined && !meia && (
            <>
              <circle cx={50} cy={50} r={raioInterno} stroke="currentColor" className="text-suave/15" strokeWidth={espessura * 0.7} />
              <circle
                cx={50}
                cy={50}
                r={raioInterno}
                stroke="currentColor"
                strokeOpacity={0.55}
                strokeWidth={espessura * 0.7}
                strokeDasharray={traco(raioInterno, interna, 2 * Math.PI * raioInterno)}
              />
            </>
          )}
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

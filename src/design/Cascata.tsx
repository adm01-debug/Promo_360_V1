import { EstadoVazio } from './EstadoVazio'
import { moedaCurta } from './formato'
import { Pilula } from './Pilula'
import type { Tom } from './estado'
import { SEM_DADO, TEXTO_DA_MARGEM, type EstadoDaMargem } from './textosDeEstado'

export interface PassoDaCascata {
  rotulo: string
  valor: number | null
  tipo: 'inicio' | 'reducao' | 'acrescimo' | 'total'
}

interface Propriedades {
  /** Nome do desenho ("Do preço de lista à margem de contribuição"). */
  rotulo: string
  passos: readonly PassoDaCascata[]
  estadoDaMargem: EstadoDaMargem
}

const TOM_DA_MARGEM: Record<EstadoDaMargem, Tom> = { prevista: 'cinza', provisoria: 'ambar', fechada: 'neutro' }

const COR: Record<PassoDaCascata['tipo'], string> = {
  inicio: 'bg-texto',
  reducao: 'bg-critico-texto/70',
  acrescimo: 'bg-ok-texto/70',
  total: 'bg-destaque',
}

const SINAL: Record<PassoDaCascata['tipo'], string> = { inicio: '', reducao: '− ', acrescimo: '+ ', total: '' }

interface Coluna {
  passo: PassoDaCascata
  /** Base e topo da barra, de 0 a 100. `null` = não dá para desenhar. */
  base: number | null
  topo: number | null
}

/**
 * Posição de cada barra. Só desenho: o total é o valor recebido, nunca a soma feita aqui.
 * A partir do primeiro passo sem valor nada mais é posicionado, e o total não é desenhado.
 */
function colunas(passos: readonly PassoDaCascata[]): Coluna[] {
  const completa = passos.every((p) => p.valor !== null)
  const niveis: { passo: PassoDaCascata; de: number; ate: number }[] = []
  let nivel = 0
  for (const passo of passos) {
    if (passo.valor === null) break
    if (passo.tipo === 'inicio') {
      niveis.push({ passo, de: 0, ate: passo.valor })
      nivel = passo.valor
    } else if (passo.tipo === 'total') {
      if (completa) niveis.push({ passo, de: 0, ate: passo.valor })
    } else {
      const proximo = passo.tipo === 'reducao' ? nivel - Math.abs(passo.valor) : nivel + Math.abs(passo.valor)
      niveis.push({ passo, de: nivel, ate: proximo })
      nivel = proximo
    }
  }
  const limites = niveis.flatMap((n) => [n.de, n.ate])
  const minimo = Math.min(0, ...limites)
  const maximo = Math.max(1, ...limites)
  const em = (v: number) => ((v - minimo) / (maximo - minimo)) * 100
  return passos.map((passo) => {
    const nivelDoPasso = niveis.find((n) => n.passo === passo)
    if (!nivelDoPasso) return { passo, base: null, topo: null }
    return {
      passo,
      base: em(Math.min(nivelDoPasso.de, nivelDoPasso.ate)),
      topo: em(Math.max(nivelDoPasso.de, nivelDoPasso.ate)),
    }
  })
}

/** Cascata de margem: do preço de lista à margem de contribuição. */
export function Cascata({ rotulo, passos, estadoDaMargem }: Propriedades) {
  if (passos.length === 0) return <EstadoVazio tipo="sem-dado" tamanho="secao" />

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-corpo font-medium">{rotulo}</span>
        <Pilula tom={TOM_DA_MARGEM[estadoDaMargem]}>{TEXTO_DA_MARGEM[estadoDaMargem]}</Pilula>
      </figcaption>
      <ol tabIndex={0} className="flex items-stretch gap-2 overflow-x-auto">
        {colunas(passos).map(({ passo, base, topo }) => {
          const desenhavel = base !== null && topo !== null
          return (
            <li key={passo.rotulo} data-passo={passo.tipo} className="flex min-w-24 flex-1 flex-col gap-2">
              <div aria-hidden="true" className="relative h-36 rounded-controle bg-relevo">
                {desenhavel ? (
                  <div
                    data-barra
                    className={`absolute inset-x-2 rounded-bolha ${COR[passo.tipo]}`}
                    style={{ bottom: `${base}%`, height: `${Math.max(topo - base, 1.5)}%` }}
                  />
                ) : (
                  <div className="hachura absolute inset-2 rounded-bolha" />
                )}
              </div>
              <p className="text-legenda text-suave">{passo.rotulo}</p>
              <p className={`numero text-corpo font-semibold ${desenhavel ? '' : 'text-cinza-texto'}`}>
                {desenhavel ? `${SINAL[passo.tipo]}${moedaCurta(Math.abs(passo.valor ?? 0))}` : SEM_DADO}
              </p>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}

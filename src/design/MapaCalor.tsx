import { EstadoVazio } from './EstadoVazio'
import { formatar, type Formato } from './formato'
import { SEM_DADO } from './textosDeEstado'

interface Propriedades {
  /** Nome do mapa ("Fila por setor e por hora"). */
  rotulo: string
  linhas: readonly string[]
  colunas: readonly string[]
  /** `celulas[linha][coluna]`; `null` = sem valor. */
  celulas: readonly (readonly (number | null)[])[]
  formato?: Formato
}

/** Um só matiz, neutro: do mais fraco ao mais forte. O texto troca de cor para manter o contraste. */
const DEGRAUS = [
  'bg-texto/5 text-texto',
  'bg-texto/15 text-texto',
  'bg-texto/30 text-texto',
  'bg-texto/60 text-superficie',
  'bg-texto/85 text-superficie',
] as const

/** Mapa de calor. Célula sem valor é hachurada em cinza e nunca usa a cor do valor zero. */
export function MapaCalor({ rotulo, linhas, colunas, celulas, formato = 'inteiro' }: Propriedades) {
  const valores = celulas.flat().filter((v): v is number => v !== null && Number.isFinite(v))
  if (linhas.length === 0 || colunas.length === 0) return <EstadoVazio tipo="sem-dado" tamanho="secao" />

  const minimo = Math.min(...valores)
  const maximo = Math.max(...valores)
  // Degrau da cor: posição do valor entre o menor e o maior recebidos (conta de desenho).
  const degrau = (valor: number) =>
    maximo === minimo ? 2 : Math.min(DEGRAUS.length - 1, Math.floor(((valor - minimo) / (maximo - minimo)) * DEGRAUS.length))

  return (
    <div role="region" aria-label={rotulo} tabIndex={0} className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1 text-legenda">
        <caption className="sr-only">{rotulo}</caption>
        <thead>
          <tr>
            <td />
            {colunas.map((coluna) => (
              <th key={coluna} scope="col" className="px-1 pb-1 font-medium text-suave">
                {coluna}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha, i) => (
            <tr key={linha}>
              <th scope="row" className="whitespace-nowrap pr-2 text-left font-medium text-suave">
                {linha}
              </th>
              {colunas.map((coluna, j) => {
                const valor = celulas[i]?.[j] ?? null
                const texto = valor === null ? SEM_DADO : formatar(valor, formato)
                return (
                  <td
                    key={coluna}
                    data-celula={valor === null ? 'sem-dado' : degrau(valor)}
                    title={`${linha}, ${coluna}: ${texto}`}
                    className={`numero h-10 min-w-12 rounded-bolha text-center font-semibold ${
                      valor === null ? 'hachura text-texto' : DEGRAUS[degrau(valor)]
                    }`}
                  >
                    {valor === null ? <span className="sr-only">{SEM_DADO}</span> : texto}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

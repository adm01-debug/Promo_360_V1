// O que a comparação e a linha do dia decidem sem desenhar nada.
import type { TrechoDoBanco } from '../dados/useComparacao'
import type { Trilha } from '../design/LinhaDoDia'
import { ESTADOS_DO_TRECHO, type EstadoDoTrecho } from '../design/textosDeEstado'

/** Sentinela e Visão não comparam pessoas. */
export const PAINEIS_SEM_COMPARACAO: readonly number[] = [11, 12]
export const PAINEIS_COM_LINHA_DO_DIA: readonly number[] = [1, 10]

const HORA = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' })

/** Trechos do banco agrupados por trilha, na hora de São Paulo. */
export function trilhasDe(trechos: readonly TrechoDoBanco[]): Trilha[] {
  const nomes = [...new Set(trechos.map((t) => t.trilha))]
  return nomes.map((nome) => {
    const daTrilha = trechos.filter((t) => t.trilha === nome)
    return {
      nome,
      fonte: daTrilha[0]?.fonte ?? '',
      trechos: daTrilha.flatMap((t) =>
        (ESTADOS_DO_TRECHO as readonly string[]).includes(t.estado)
          ? [{ inicio: HORA.format(new Date(t.inicio)), fim: HORA.format(new Date(t.fim)), estado: t.estado as EstadoDoTrecho }]
          : [],
      ),
    }
  })
}

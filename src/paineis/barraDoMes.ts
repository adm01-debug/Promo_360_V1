// A barra "o mês até aqui" da Visão geral. Os três números do motor são acumulados (ficha 01):
// "já garantido" contém o faturado, e a previsão contém o garantido. A barra soma fatias, então cada
// fatia é o que o número acrescenta ao anterior; a legenda diz o número inteiro.
import type { NumeroDoPainel } from '../dados/useIndicadores'
import type { ParteDaBarra } from '../design/BarraDeMeta'
import { numeroNaTela, type ContextoDaLeitura, type NumeroNaTela } from './dadosReais'

export const CODIGOS_DO_MES = { faturado: 'P01.F2.I01', garantido: 'P01.F2.I02', previsto: 'P01.F2.I03', meta: 'P01.F2.I04' } as const

export interface BarraDoMes {
  partes: ParteDaBarra[]
  meta: number | null
  /** O faturado, que dá o estado, a fonte e a hora da barra. `null`: o banco não tem o número. */
  faturado: NumeroNaTela | null
}

const fatia = (ate: number | null, desde: number | null) => (ate === null || desde === null ? null : Math.max(ate - desde, 0))

export function barraDoMes(numeros: ReadonlyMap<string, NumeroDoPainel>, leitura: ContextoDaLeitura = {}): BarraDoMes {
  const de = (codigo: string) => {
    const n = numeros.get(codigo)
    return n ? numeroNaTela(n, leitura) : null
  }
  const faturado = de(CODIGOS_DO_MES.faturado)
  const f = faturado?.valor ?? null
  const g = de(CODIGOS_DO_MES.garantido)?.valor ?? null
  const p = de(CODIGOS_DO_MES.previsto)?.valor ?? null
  const metaDoFaturado = faturado && typeof faturado.meta === 'object' ? faturado.meta.alvo : null
  return {
    faturado,
    meta: de(CODIGOS_DO_MES.meta)?.valor ?? metaDoFaturado,
    partes: [
      { rotulo: 'Faturado', valor: f },
      { rotulo: 'Já garantido', valor: fatia(g, f), mostrar: g },
      // Sem o garantido não há como separar o que a previsão acrescenta.
      { rotulo: 'Previsto', valor: fatia(p, g), mostrar: p },
    ],
  }
}

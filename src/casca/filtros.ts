import { useOutletContext } from 'react-router-dom'

export const TODAS_AS_EMPRESAS = 'todas'

// PENDÊNCIA: a lista das três empresas emissoras (Q54) ainda não tem fonte. Enquanto o sistema
// dono não publicar os nomes, o seletor oferece só o consolidado — nenhum nome é inventado aqui.
export const EMPRESAS = [{ id: TODAS_AS_EMPRESAS, rotulo: 'Todas as empresas' }] as const

/** O painel abre em "este mês" (Q29). */
export const PERIODOS = [
  { id: 'este-mes', rotulo: 'Este mês' },
  { id: 'mes-anterior', rotulo: 'Mês anterior' },
  { id: 'este-trimestre', rotulo: 'Este trimestre' },
  { id: 'este-ano', rotulo: 'Este ano' },
] as const

export const PERIODO_PADRAO = PERIODOS[0].id

export interface Filtros {
  empresa: string
  periodo: string
}

export const useFiltros = () => useOutletContext<Filtros>()

export const rotuloDe = (lista: readonly { id: string; rotulo: string }[], id: string): string =>
  lista.find((item) => item.id === id)?.rotulo ?? id

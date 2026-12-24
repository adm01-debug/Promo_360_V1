// O recorte da tela (empresa, período e nível) mora no endereço: sobrevive a recarregar e pode ser
// reaberto. Vale para todo número financeiro, fiscal e de vendas (Q54).
import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

export const TODAS_AS_EMPRESAS = 'todas'

/** O painel abre em "este mês", contra o mês anterior e a meta (Q29). O padrão virá de `config.parametro` (F9). */
export const PERIODOS = [
  { id: 'este-mes', rotulo: 'Este mês' },
  { id: 'mes-anterior', rotulo: 'Mês anterior' },
  { id: 'este-trimestre', rotulo: 'Este trimestre' },
  { id: 'este-ano', rotulo: 'Este ano' },
] as const

export const PERIODO_PADRAO = PERIODOS[0].id

export type Nivel = 'empresa' | 'departamento' | 'pessoa'

export interface Recorte {
  /** `todas` ou o código da empresa emissora (a lista vem de `nucleo.empresa_emissora`, na F2). */
  empresa: string
  periodo: string
  nivel: Nivel
  setor: string | null
  pessoa: string | null
}

const ehPeriodo = (id: string | null): id is (typeof PERIODOS)[number]['id'] => PERIODOS.some((p) => p.id === id)

/** Lê o recorte dos parâmetros do endereço. Valor ausente ou estranho cai no padrão. */
export function recorteDe(parametros: URLSearchParams): Recorte {
  const setor = parametros.get('setor') || null
  // Pessoa só existe dentro de um departamento.
  const pessoa = setor ? parametros.get('pessoa') || null : null
  const periodo = parametros.get('periodo')
  return {
    empresa: parametros.get('empresa') || TODAS_AS_EMPRESAS,
    periodo: ehPeriodo(periodo) ? periodo : PERIODO_PADRAO,
    nivel: pessoa ? 'pessoa' : setor ? 'departamento' : 'empresa',
    setor,
    pessoa,
  }
}

/** Escreve o recorte nos parâmetros, sem mexer nos demais. Valor padrão não suja o endereço. */
export function comRecorte(atuais: URLSearchParams, recorte: Recorte): URLSearchParams {
  const proximos = new URLSearchParams(atuais)
  const escrever = (chave: string, valor: string | null, padrao?: string) => {
    if (valor === null || valor === padrao) proximos.delete(chave)
    else proximos.set(chave, valor)
  }
  escrever('empresa', recorte.empresa, TODAS_AS_EMPRESAS)
  escrever('periodo', recorte.periodo, PERIODO_PADRAO)
  escrever('setor', recorte.setor)
  escrever('pessoa', recorte.setor ? recorte.pessoa : null)
  escrever('nivel', recorte.pessoa && recorte.setor ? 'pessoa' : recorte.setor ? 'departamento' : null)
  return proximos
}

/**
 * O recorte que acompanha a troca de painel (`?empresa=…&periodo=…`, ou nada no padrão). Setor e
 * pessoa ficam para trás: valem só para o painel de origem.
 */
export function buscaDoRecorte(atuais: URLSearchParams): string {
  const busca = comRecorte(new URLSearchParams(), { ...recorteDe(atuais), setor: null, pessoa: null, nivel: 'empresa' }).toString()
  return busca && `?${busca}`
}

export function useBuscaDoRecorte(): string {
  return buscaDoRecorte(useSearchParams()[0])
}

export function useRecorte() {
  const [parametros, setParametros] = useSearchParams()
  const recorte = useMemo(() => recorteDe(parametros), [parametros])

  /** Troca empresa ou período, mantendo o resto. */
  const mudar = useCallback(
    (parcial: Partial<Pick<Recorte, 'empresa' | 'periodo'>>) => {
      setParametros((atuais) => comRecorte(atuais, { ...recorteDe(atuais), ...parcial }), { replace: true })
    },
    [setParametros],
  )

  /** Desce de nível (clique no item da tela). Cria entrada no histórico: "voltar" sobe de novo. */
  const descer = useCallback(
    (destino: { setor: string; pessoa?: string | null }) => {
      setParametros((atuais) =>
        comRecorte(atuais, { ...recorteDe(atuais), setor: destino.setor, pessoa: destino.pessoa ?? null }),
      )
    },
    [setParametros],
  )

  /** Sobe para o nível pedido (clique nas migalhas), limpando o que está abaixo. */
  const subirPara = useCallback(
    (nivel: Nivel) => {
      setParametros((atuais) => {
        const atual = recorteDe(atuais)
        return comRecorte(atuais, {
          ...atual,
          setor: nivel === 'empresa' ? null : atual.setor,
          pessoa: nivel === 'pessoa' ? atual.pessoa : null,
        })
      })
    },
    [setParametros],
  )

  return { recorte, mudar, descer, subirPara }
}

export const rotuloDe = (lista: readonly { id: string; rotulo: string }[], id: string): string =>
  lista.find((item) => item.id === id)?.rotulo ?? id

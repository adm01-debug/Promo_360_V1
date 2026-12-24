// Junta a meta escrita de um resultado-chave com o número que o painel já leu. Sem meta, sem valor,
// com unidade diferente ou em estado que não é "ok", não há percentual: nada é estimado.
import type { MetaDoOkr } from '../dados/useMetasOkr'
import { formatoDaUnidade, type NumeroNaTela } from './dadosReais'

export interface Atingimento {
  alvo: number
  formato: NumeroNaTela['formato']
  valor: number | null
  /** Valor sobre a meta, em %, como o banco calcula a meta dos indicadores. */
  percentual: number | null
  dentro: boolean | null
}

export function atingimento(meta: MetaDoOkr, numero: NumeroNaTela | null): Atingimento {
  const { formato, fator } = formatoDaUnidade(meta.unidade)
  const alvo = meta.meta * fator
  const valor = numero && numero.estado === 'ok' && numero.formato === formato ? numero.valor : null
  if (valor === null || alvo === 0) return { alvo, formato, valor, percentual: null, dentro: null }
  return { alvo, formato, valor, percentual: (valor / alvo) * 100, dentro: meta.sentido === 'menor_melhor' ? valor <= alvo : valor >= alvo }
}

/**
 * KPI e OKR lado a lado: o número cuja meta está em branco passa a mostrar a meta escrita no OKR.
 * O percentual do cartão só entra quando mais é melhor; no sentido contrário ele se leria ao avesso,
 * e quem diz "dentro" ou "fora" é a linha do OKR.
 */
export function comMetaDoOkr(numero: NumeroNaTela, codigo: string, metas: readonly MetaDoOkr[]): NumeroNaTela {
  const meta = metas.find((m) => m.indicadorCodigo === codigo)
  if (!meta || numero.meta !== 'sua-meta') return numero
  const lido = atingimento(meta, numero)
  if (lido.valor === null) return numero
  return { ...numero, meta: { alvo: lido.alvo, atingido: meta.sentido === 'maior_melhor' ? lido.percentual : null } }
}

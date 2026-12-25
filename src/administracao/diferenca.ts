import type { Json } from '../dados/banco.tipos'
import { dataHora } from '../design/formato'

export interface CampoMudado {
  campo: string
  antes: string
  depois: string
}

const SEM_INTERESSE = new Set(['id', 'atualizado_em', 'criado_em', 'liberado_em'])

function escrever(valor: Json | undefined): string {
  if (valor === null || valor === undefined || valor === '') return 'em branco'
  if (typeof valor === 'boolean') return valor ? 'sim' : 'não'
  if (typeof valor === 'number') return valor.toLocaleString('pt-BR', { maximumFractionDigits: 6 })
  if (typeof valor === 'string') return /^\d{4}-\d{2}-\d{2}T/.test(valor) ? dataHora(valor) : valor
  if (Array.isArray(valor) && valor.every((v) => typeof v !== 'object')) return valor.length ? valor.map(String).join(', ') : 'em branco'
  return JSON.stringify(valor)
}

const objeto = (v: Json | null): Record<string, Json | undefined> => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

/** Só os campos que mudaram entre as duas versões da linha. Código interno (`…_id`, `…_por`) fica de fora: a tela mostra o nome. */
export function camposMudados(anterior: Json | null, novo: Json | null): CampoMudado[] {
  const a = objeto(anterior)
  const n = objeto(novo)
  return [...new Set([...Object.keys(a), ...Object.keys(n)])]
    .filter((campo) => !SEM_INTERESSE.has(campo) && !/_(id|por)$/.test(campo) && JSON.stringify(a[campo] ?? null) !== JSON.stringify(n[campo] ?? null))
    .map((campo) => ({ campo: campo.replace(/_/g, ' '), antes: escrever(a[campo]), depois: escrever(n[campo]) }))
}

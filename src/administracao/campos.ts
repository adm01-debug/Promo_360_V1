// Leitura e escrita dos campos das telas da administração: só texto e número, sem componente.
import type { Json } from '../dados/banco.tipos'

export const PERFIL: Record<string, string> = { master: 'dono', dev: 'desenvolvedor', leitor: 'leitor' }
const DO_BANCO = new Set(['postgres', 'service_role', 'supabase_admin'])

/** Quem mudou, como o banco devolve: nome da pessoa, perfil ou papel do banco (migration e rotina). */
export function nomeDeQuem(quem: string | null): string {
  if (!quem) return 'autor não registrado'
  return DO_BANCO.has(quem) ? 'rotina do sistema' : (PERFIL[quem] ?? quem)
}

/** "1.234,5" ou "1234.5" → 1234.5. Vazio → null. Texto que não é número → NaN. */
export function numeroDigitado(texto: string): number | null {
  const limpo = texto.trim()
  if (limpo === '') return null
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(limpo)) return Number(limpo.replace(/\./g, '').replace(',', '.'))
  return /^-?\d+([.,]\d+)?$/.test(limpo) ? Number(limpo.replace(',', '.')) : NaN
}

/** Número obrigatório e positivo ou zero: devolve o valor ou lança a frase para a tela. */
export function exigirNumero(texto: string, campo: string): number {
  const valor = numeroDigitado(texto)
  if (valor === null || Number.isNaN(valor) || valor < 0) throw new Error(`Preencha "${campo}" com um número, zero ou maior.`)
  return valor
}

/** Inteiro opcional: vazio devolve `null`. */
export function inteiroOpcional(texto: string, campo: string, minimo = 0): number | null {
  const valor = numeroDigitado(texto)
  if (valor === null) return null
  if (!Number.isInteger(valor) || valor < minimo) throw new Error(`Preencha "${campo}" com um número inteiro a partir de ${minimo}, ou deixe em branco.`)
  return valor
}

export const numeroNaTela = (valor: number): string => valor.toLocaleString('pt-BR', { maximumFractionDigits: 6 })
export const comUnidade = (valor: number | null, unidade: string | null): string =>
  valor === null ? 'em branco' : `${numeroNaTela(valor)}${unidade ? (unidade === '%' ? '%' : ` ${unidade}`) : ''}`

export const OPCOES_DO_PARAMETRO: Record<string, readonly { id: string; rotulo: string }[]> = {
  'periodo.padrao': [
    { id: 'hoje', rotulo: 'Hoje' },
    { id: 'esta_semana', rotulo: 'Esta semana' },
    { id: 'este_mes', rotulo: 'Este mês' },
    { id: 'mes_anterior', rotulo: 'Mês anterior' },
    { id: 'este_trimestre', rotulo: 'Este trimestre' },
    { id: 'este_ano', rotulo: 'Este ano' },
  ],
  'frete.rateio': [
    { id: 'peso', rotulo: 'Por peso' },
    { id: 'valor', rotulo: 'Por valor' },
  ],
}
const PALAVRAS: Record<string, string> = { mes_anterior: 'mês anterior', meta: 'meta' }

export function valorNaTela(parametro: { chave: string; unidade: string | null }, valor: unknown): string {
  if (valor === null || valor === undefined) return 'em branco'
  if (typeof valor === 'number') return parametro.unidade === 'R$' ? `R$ ${numeroNaTela(valor)}` : comUnidade(valor, parametro.unidade)
  if (Array.isArray(valor)) return valor.map((v) => PALAVRAS[String(v)] ?? String(v)).join(' e ')
  const texto = String(valor)
  return OPCOES_DO_PARAMETRO[parametro.chave]?.find((o) => o.id === texto)?.rotulo ?? texto
}

/** "12 disparos, 9 de 10 confirmados". Sem desfecho apurado, diz que ainda não há. */
export function acerto(regra: { disparos: number | null; confirmados: number | null; com_desfecho: number | null }): string | null {
  if (regra.disparos === null) return null
  if (regra.disparos === 0) return 'nenhum disparo até agora'
  const disparos = `${regra.disparos} ${regra.disparos === 1 ? 'disparo' : 'disparos'}`
  return regra.com_desfecho ? `${disparos}; ${regra.confirmados ?? 0} de ${regra.com_desfecho} apurados se confirmaram` : `${disparos}; nenhum apurado ainda`
}

/** "10:00-10:15, 15:00-15:15" → a lista que o motor lê. */
export function lerPausas(texto: string): { inicio: string; fim: string }[] {
  return texto
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((pausa) => {
      const partes = /^([01]\d|2[0-3]):([0-5]\d)\s*(?:-|–|às)\s*([01]\d|2[0-3]):([0-5]\d)$/.exec(pausa)
      const inicio = partes && `${partes[1]}:${partes[2]}`
      const fim = partes && `${partes[3]}:${partes[4]}`
      if (!inicio || !fim || inicio >= fim) throw new Error('Escreva as pausas assim: 10:00-10:15, 15:00-15:15.')
      return { inicio, fim }
    })
}

export function escreverPausas(pausas: Json | null): string {
  if (!Array.isArray(pausas)) return ''
  return pausas.flatMap((p) => (p && typeof p === 'object' && !Array.isArray(p) ? [`${String(p.inicio)}-${String(p.fim)}`] : [])).join(', ')
}

/** Banheiro e vestiário nunca entram; o banco também recusa. */
export function lerZonas(texto: string): string[] {
  const zonas = texto
    .split(',')
    .map((z) => z.trim())
    .filter(Boolean)
  if (zonas.some((z) => /banheiro|vesti[aá]rio|sanit[aá]rio/i.test(z))) throw new Error('Banheiro e vestiário nunca são zona de trabalho.')
  return zonas
}

// A trilha do pedido na Visão geral: casa o que o motor devolve por etapa com os nomes da ficha.
// A ordem é a da ficha; a altura da barra é só conta de desenho.
import type { LinhaDaAbertura } from '../dados/useAbertura'
import type { EtapaDaTrilha } from '../design/TrilhaDeEtapas'

/** "Gravação" e "gravacao" são a mesma etapa. */
const igual = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export function trilhaDaJornada(nomes: readonly string[], linhas: readonly LinhaDaAbertura[]) {
  const porEtapa = new Map<string, LinhaDaAbertura>()
  for (const l of linhas) {
    // O sistema dono manda a chave e o rótulo; vale o que casar com o nome da ficha.
    const nome = nomes.find((n) => igual(n) === igual(l.rotulo) || igual(n) === igual(l.chave))
    if (nome !== undefined) porEtapa.set(nome, l)
  }
  const usadas = new Set(porEtapa.values())
  const maior = Math.max(0, ...[...porEtapa.values()].map((l) => l.valor))
  const etapas: EtapaDaTrilha[] = nomes.map((nome) => {
    const linha = porEtapa.get(nome)
    return { nome, quantidade: linha?.valor ?? null, proporcao: linha && maior > 0 ? linha.valor / maior : null, gargalo: false }
  })
  // Etapa com outro nome não some: aparece escrita embaixo da trilha.
  return { etapas, fora: linhas.filter((l) => !usadas.has(l)) }
}

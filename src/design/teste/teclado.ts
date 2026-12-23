// Apoio de teste. O jsdom não transforma Enter e Espaço em clique, como o navegador faz em botão
// e ligação nativos. Estas funções reproduzem essa regra do navegador e FALHAM se o elemento não
// for nativo: é o que garante que o componente não depende de código próprio para o teclado.
// O teclado de verdade é conferido no navegador por scripts/capturar-telas.ts (etapa 032).
import { fireEvent } from '@testing-library/react'

type Tecla = 'Enter' | ' '

export function ativarPeloTeclado(elemento: Element, tecla: Tecla): void {
  const nome = elemento.tagName
  const ehBotao = nome === 'BUTTON' && !(elemento as HTMLButtonElement).disabled
  const ehLigacao = nome === 'A' && elemento.hasAttribute('href')
  const ehResumo = nome === 'SUMMARY'
  if (!ehBotao && !ehLigacao && !ehResumo) {
    throw new Error(`<${nome.toLowerCase()}> não é ativado pelo teclado no navegador: use <button> ou <a href>`)
  }
  if (ehLigacao && tecla === ' ') throw new Error('Espaço não ativa ligação no navegador')
  ;(elemento as HTMLElement).focus()
  if (document.activeElement !== elemento) throw new Error('o elemento não recebe foco')
  const seguiu = fireEvent.keyDown(elemento, { key: tecla })
  fireEvent.keyUp(elemento, { key: tecla })
  if (seguiu) fireEvent.click(elemento)
}

/** Elementos que recebem foco com Tab, na ordem do documento. */
export function focaveis(raiz: ParentNode = document): HTMLElement[] {
  const seletor = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]'
  return [...raiz.querySelectorAll<HTMLElement>(seletor)].filter((e) => e.tabIndex >= 0)
}

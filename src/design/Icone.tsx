import { ICONES, type NomeDoIcone } from './icones'

interface Propriedades {
  nome: NomeDoIcone
  tamanho?: 16 | 20 | 24
  /** Com rótulo o ícone é lido em voz alta; sem rótulo é só decoração (`aria-hidden`). */
  rotulo?: string
  className?: string
}

export function Icone({ nome, tamanho = 20, rotulo, className }: Propriedades) {
  const Desenho = ICONES[nome]
  return rotulo ? (
    <Desenho size={tamanho} strokeWidth={1.75} role="img" aria-label={rotulo} className={className} />
  ) : (
    <Desenho size={tamanho} strokeWidth={1.75} aria-hidden="true" focusable="false" className={className} />
  )
}

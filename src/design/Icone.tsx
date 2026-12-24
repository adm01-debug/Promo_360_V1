import { ICONES, type NomeDoIcone } from './icones'

interface Propriedades {
  nome: NomeDoIcone
  /** Lado do desenho, em px: 16, 20 ou 24 na tela; 21, 22 e 29 dentro do disco de ícone (`ChipDeIcone`). */
  tamanho?: number
  /** Com rótulo o ícone é lido em voz alta; sem rótulo é só decoração (`aria-hidden`). */
  rotulo?: string
  /** Espessura do traço. */
  traco?: number
  /** Cor do traço quando não é a do texto (o degradê do disco de ícone). */
  cor?: string
  className?: string
}

export function Icone({ nome, tamanho = 20, rotulo, traco = 2, cor, className }: Propriedades) {
  const Desenho = ICONES[nome]
  return rotulo ? (
    <Desenho size={tamanho} strokeWidth={traco} color={cor} role="img" aria-label={rotulo} className={className} />
  ) : (
    <Desenho size={tamanho} strokeWidth={traco} color={cor} aria-hidden="true" focusable="false" className={className} />
  )
}

import { ICONES, type NomeDoIcone } from './icones'

interface Propriedades {
  nome: NomeDoIcone
  /** 21, 22 e 29 são as medidas do desenho dentro do disco de ícone (`ChipDeIcone`). */
  tamanho?: 16 | 20 | 21 | 22 | 24 | 29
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

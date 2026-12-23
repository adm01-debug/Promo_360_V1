import { Seletor } from './Seletor'

interface Propriedades {
  valor: string
  opcoes: readonly { id: string; rotulo: string }[]
  aoMudar: (id: string) => void
}

/** Período do recorte. Abre em "este mês", comparado com o mês anterior e com a meta (Q29). */
export function SeletorPeriodo({ valor, opcoes, aoMudar }: Propriedades) {
  return <Seletor rotulo="Período" icone="calendario" valor={valor} opcoes={opcoes} aoMudar={aoMudar} />
}

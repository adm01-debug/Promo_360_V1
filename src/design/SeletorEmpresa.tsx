import { Seletor } from './Seletor'
import { EMPRESAS_AGUARDANDO, TODAS_AS_EMPRESAS_ROTULO } from './textosDeEstado'

interface Propriedades {
  valor: string
  /** Código do consolidado ("todas"). */
  todas: string
  /** Empresas emissoras recebidas do banco. Sem lista, só o consolidado e a nota. */
  empresas?: readonly { id: string; nome: string }[]
  aoMudar: (id: string) => void
  /** Nome para a empresa escolhida que ainda não está na lista: nunca mostrar "todas" no lugar. */
  escolhida?: string
  /** Painel em que a empresa não filtra: campo desligado, com o motivo. */
  semEfeito?: string
  /** A lista não pôde ser lida: não é "aguardando". */
  falha?: string
}

/** Vale para todo número financeiro, fiscal e de vendas (Q54). Nenhum nome de empresa é inventado aqui. */
export function SeletorEmpresa({ valor, todas, empresas = [], aoMudar, escolhida, semEfeito, falha }: Propriedades) {
  const opcoes = [{ id: todas, rotulo: TODAS_AS_EMPRESAS_ROTULO }, ...empresas.map((e) => ({ id: e.id, rotulo: e.nome }))]
  if (escolhida && !opcoes.some((o) => o.id === valor)) opcoes.push({ id: valor, rotulo: escolhida })
  const conhecido = opcoes.some((o) => o.id === valor)
  return (
    <Seletor
      rotulo="Empresa"
      icone="empresa"
      valor={conhecido && !semEfeito ? valor : todas}
      opcoes={opcoes}
      aoMudar={aoMudar}
      desabilitado={semEfeito !== undefined}
      nota={semEfeito ?? (empresas.length === 0 ? (falha ?? EMPRESAS_AGUARDANDO) : undefined)}
    />
  )
}

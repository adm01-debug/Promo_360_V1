import { Seletor } from './Seletor'
import { EMPRESAS_AGUARDANDO, TODAS_AS_EMPRESAS_ROTULO } from './textosDeEstado'

interface Propriedades {
  valor: string
  /** Código do consolidado ("todas"). */
  todas: string
  /** Empresas emissoras recebidas do banco. Sem lista, só o consolidado e a nota. */
  empresas?: readonly { id: string; nome: string }[]
  aoMudar: (id: string) => void
}

/** Vale para todo número financeiro, fiscal e de vendas (Q54). Nenhum nome de empresa é inventado aqui. */
export function SeletorEmpresa({ valor, todas, empresas = [], aoMudar }: Propriedades) {
  const opcoes = [{ id: todas, rotulo: TODAS_AS_EMPRESAS_ROTULO }, ...empresas.map((e) => ({ id: e.id, rotulo: e.nome }))]
  const conhecido = opcoes.some((o) => o.id === valor)
  return (
    <Seletor
      rotulo="Empresa"
      icone="empresa"
      valor={conhecido ? valor : todas}
      opcoes={opcoes}
      aoMudar={aoMudar}
      nota={empresas.length === 0 ? EMPRESAS_AGUARDANDO : undefined}
    />
  )
}

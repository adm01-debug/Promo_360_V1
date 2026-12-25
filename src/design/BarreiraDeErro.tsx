import { Component, type ErrorInfo, type ReactNode } from 'react'
import { EstadoVazio } from './EstadoVazio'

interface Propriedades {
  children: ReactNode
  /** Mudou (outra rota): a barreira se desarma e tenta desenhar de novo. */
  chave?: string
}

interface Estado {
  quebrou: boolean
  chave?: string
}

/** Uma tela que quebra ao desenhar mostra o erro padrão no lugar dela; o menu e o topo continuam de pé. */
export class BarreiraDeErro extends Component<Propriedades, Estado> {
  state: Estado = { quebrou: false, chave: this.props.chave }

  static getDerivedStateFromError(): Partial<Estado> {
    return { quebrou: true }
  }

  static getDerivedStateFromProps(props: Propriedades, estado: Estado): Partial<Estado> | null {
    return props.chave === estado.chave ? null : { quebrou: false, chave: props.chave }
  }

  componentDidCatch(erro: Error, info: ErrorInfo) {
    console.error('A tela quebrou ao desenhar.', erro, info.componentStack)
  }

  render() {
    if (!this.state.quebrou) return this.props.children
    return <EstadoVazio tipo="erro" tamanho="pagina" nivel="h1" acao={{ aoAcionar: () => this.setState({ quebrou: false }) }} />
  }
}

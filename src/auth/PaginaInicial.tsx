import { Navigate } from 'react-router-dom'
import { PaginaDeEstado } from '../PaginaDeEstado'
import { PAINEIS } from '../paineis/fichas'
import { useAcesso } from './contexto'
import { podeVerPainel } from './permissoes'

/** Abre o primeiro painel que o dono liberou a quem entrou. Sem nenhum, explica em vez de mostrar "negado". */
export function PaginaInicial() {
  const { permissoes: leitura, recarregarPermissoes } = useAcesso()
  const situacao = leitura?.situacao ?? 'erro'

  if (situacao === 'carregando') {
    return (
      <PaginaDeEstado aba="Carregando" tipo="carregando" titulo="Conferindo o que você pode ver" />
    )
  }
  if (situacao === 'erro') {
    return (
      <PaginaDeEstado
        aba="Erro"
        tipo="erro"
        titulo="não foi possível conferir as suas permissões"
        detalhe="Nada foi aberto. Tente de novo em instantes."
        acao={{ aoAcionar: () => recarregarPermissoes?.() }}
      />
    )
  }
  const primeiro = PAINEIS.find((painel) => podeVerPainel(leitura?.permissoes, painel))
  if (!primeiro) {
    return <PaginaDeEstado aba="Início" tipo="sem-permissao" titulo="nenhum painel foi liberado para você ainda" detalhe="Quem libera o acesso é o dono." />
  }
  return <Navigate to={`/painel/${primeiro.slug}`} replace />
}

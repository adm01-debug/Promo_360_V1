import { Navigate } from 'react-router-dom'
import { PAINEIS } from '../paineis/fichas'
import { useAcesso } from './contexto'
import { podeVerPainel } from './permissoes'

/** Abre o primeiro painel que o dono liberou a quem entrou. Sem nenhum, explica em vez de mostrar "negado". */
export function PaginaInicial() {
  const { permissoes: leitura, recarregarPermissoes } = useAcesso()
  const situacao = leitura?.situacao ?? 'erro'

  if (situacao === 'carregando') {
    return (
      <p role="status" className="text-corpo text-suave">
        Conferindo o que você pode ver…
      </p>
    )
  }
  if (situacao === 'erro') {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 text-corpo">
        <p>Não foi possível conferir as suas permissões. Nada foi aberto.</p>
        <button className="botao" type="button" onClick={() => recarregarPermissoes?.()}>
          Tentar de novo
        </button>
      </div>
    )
  }
  const primeiro = PAINEIS.find((painel) => podeVerPainel(leitura?.permissoes, painel))
  if (!primeiro) {
    return <p className="text-corpo text-suave">Nenhum painel foi liberado para você ainda. Quem libera o acesso é o dono.</p>
  }
  return <Navigate to={`/painel/${primeiro.slug}`} replace />
}

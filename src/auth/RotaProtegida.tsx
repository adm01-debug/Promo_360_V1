import { useEffect } from 'react'
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom'
import { registrarAcesso, type TipoDeAcesso } from '../dados/registroDeAcesso'
import { PaginaDeEstado } from '../PaginaDeEstado'
import { painelPorSlug } from '../paineis/fichas'
import { useAcesso } from './contexto'
import { podeAdministrar, podeVerPainel } from './permissoes'

interface Props {
  /** Número do painel que a rota abre, ou `da-rota` para ler o painel do endereço (`painel/:slug`). */
  painel?: number | 'da-rota'
  /** Área de administração: só o dono e o desenvolvedor. */
  exigeAdministracao?: boolean
}

/**
 * Só passa quem entrou com as duas etapas; os demais vão para /entrar e voltam depois.
 * Com `painel` ou `exigeAdministracao`, só passa quem o dono liberou, e o acesso (aberto ou negado)
 * vai para o registro. Enquanto as permissões carregam, ou se a leitura falhar, nada abre.
 * A tela só esconde: quem decide de verdade é a RLS do banco.
 */
export function RotaProtegida({ painel, exigeAdministracao = false }: Props) {
  const { etapa, usuario, permissoes: leitura, recarregarPermissoes } = useAcesso()
  const local = useLocation()
  const { slug } = useParams()

  const autenticado = etapa === 'autenticado' && usuario !== null
  const comPermissao = painel !== undefined || exigeAdministracao
  // Contexto sem a leitura das permissões = nada liberado.
  const situacao = leitura?.situacao ?? 'erro'
  const numero = painel === 'da-rota' ? painelPorSlug(slug)?.n : painel
  const liberado = exigeAdministracao
    ? podeAdministrar(leitura?.permissoes)
    : numero !== undefined && podeVerPainel(leitura?.permissoes, numero)

  let aRegistrar: TipoDeAcesso | null = null
  if (autenticado && comPermissao && situacao === 'pronto' && (exigeAdministracao || numero !== undefined)) {
    if (!liberado) aRegistrar = 'negado'
    else aRegistrar = exigeAdministracao ? 'administracao_aberta' : 'painel_aberto'
  }
  const usuarioId = usuario?.id
  useEffect(() => {
    if (aRegistrar && usuarioId) void registrarAcesso(aRegistrar, exigeAdministracao ? undefined : numero)
  }, [aRegistrar, numero, exigeAdministracao, usuarioId])

  if (!autenticado) return <Navigate to="/entrar" replace state={{ de: local.pathname + local.search }} />
  if (!comPermissao) return <Outlet />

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
  // Endereço de painel que não existe: a página do painel diz "não encontrado".
  if (painel === 'da-rota' && numero === undefined) return <Outlet />
  if (!liberado) {
    return <PaginaDeEstado aba="Sem acesso" tipo="sem-permissao" detalhe="Quem libera o acesso é o dono." />
  }
  return <Outlet />
}

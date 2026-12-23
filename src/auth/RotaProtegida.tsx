import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAcesso } from './contexto'
import { ehMaster } from './permissoes'

/** Só passa quem entrou com as duas etapas. Os demais vão para /entrar e voltam depois. */
export function RotaProtegida({ exigeMaster = false }: { exigeMaster?: boolean }) {
  const { etapa, usuario } = useAcesso()
  const local = useLocation()

  if (etapa !== 'autenticado' || !usuario) {
    return <Navigate to="/entrar" replace state={{ de: local.pathname }} />
  }
  if (exigeMaster && !ehMaster(usuario)) return <Navigate to="/" replace />
  return <Outlet />
}

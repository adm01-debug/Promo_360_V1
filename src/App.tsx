import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProvedorDeAcesso } from './auth/ProvedorDeAcesso'
import { RotaProtegida } from './auth/RotaProtegida'
import { Casca } from './casca/Casca'
import { Administracao } from './paginas/Administracao'
import { Entrar } from './paginas/Entrar'
import { PaginaPainel } from './paineis/PaginaPainel'
import { PAINEIS } from './paineis/fichas'

export function App() {
  return (
    <BrowserRouter>
      <ProvedorDeAcesso>
        <Routes>
          <Route path="/entrar" element={<Entrar />} />
          <Route element={<RotaProtegida />}>
            <Route element={<Casca />}>
              <Route index element={<Navigate to={`/painel/${PAINEIS[0]?.slug}`} replace />} />
              <Route path="painel/:slug" element={<PaginaPainel />} />
              <Route element={<RotaProtegida exigeMaster />}>
                <Route path="administracao" element={<Administracao />} />
              </Route>
              <Route path="*" element={<p className="text-sm text-suave">Página não encontrada.</p>} />
            </Route>
          </Route>
        </Routes>
      </ProvedorDeAcesso>
    </BrowserRouter>
  )
}

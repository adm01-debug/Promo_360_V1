import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ProvedorDeAcesso } from './auth/ProvedorDeAcesso'
import { RotaProtegida } from './auth/RotaProtegida'
import { Casca } from './casca/Casca'
import { Administracao } from './administracao/Administracao'
import { Entrar } from './auth/Entrar'
import { PaginaInicial } from './auth/PaginaInicial'
import { PerdiAutenticador } from './auth/PerdiAutenticador'
import { RotaDoPainel } from './paineis/registro'

export function App() {
  return (
    <BrowserRouter>
      <ProvedorDeAcesso>
        <Routes>
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/entrar/perdi-o-autenticador" element={<PerdiAutenticador />} />
          <Route element={<RotaProtegida />}>
            <Route element={<Casca />}>
              <Route index element={<PaginaInicial />} />
              <Route path="painel/:slug" element={<RotaProtegida painel="da-rota" />}>
                <Route index element={<RotaDoPainel />} />
              </Route>
              <Route element={<RotaProtegida exigeAdministracao />}>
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

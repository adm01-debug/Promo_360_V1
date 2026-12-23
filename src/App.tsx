import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ProvedorDeAcesso } from './auth/ProvedorDeAcesso'
import { RotaProtegida } from './auth/RotaProtegida'
import { Casca } from './casca/Casca'
import { Administracao } from './administracao/Administracao'
import { Entrar } from './auth/Entrar'
import { PaginaInicial } from './auth/PaginaInicial'
import { EstadoVazio } from './design/EstadoVazio'
import { PerdiAutenticador } from './auth/PerdiAutenticador'
import { RotaDoPainel } from './paineis/registro'

// Só em desenvolvimento, e fora do pacote principal: no pacote de produção `import.meta.env.DEV`
// vira `false`, o empacotador descarta os dois e `scripts/conferir-pacote.ts` confere.
const Catalogo = import.meta.env.DEV ? lazy(() => import('./design/catalogo/Catalogo')) : null
const PreviaDaCasca = import.meta.env.DEV ? lazy(() => import('./casca/previa/PreviaDaCasca')) : null

const NaoEncontrada = () => <p className="p-8 text-sm text-suave">Página não encontrada.</p>
const Carregando = () => <EstadoVazio tipo="carregando" tamanho="pagina" titulo="Carregando a página" />

export function App() {
  // Prévia da casca sem login (só desenvolvimento): roteador próprio, com a base em /dev/casca.
  if (PreviaDaCasca && window.location.pathname.startsWith('/dev/casca')) {
    return (
      <Suspense fallback={<Carregando />}>
        <PreviaDaCasca />
      </Suspense>
    )
  }

  return (
    <BrowserRouter>
      <ProvedorDeAcesso>
        <Routes>
          <Route path="/entrar" element={<Entrar />} />
          {/* Catálogo interno de componentes: até o banco de acesso existir (F2), só em desenvolvimento. */}
          <Route
            path="/dev/*"
            element={
              Catalogo ? (
                <Suspense fallback={<Carregando />}>
                  <Routes>
                    <Route path="componentes" element={<Catalogo />} />
                    <Route path="*" element={<NaoEncontrada />} />
                  </Routes>
                </Suspense>
              ) : (
                <NaoEncontrada />
              )
            }
          />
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
              <Route path="*" element={<NaoEncontrada />} />
            </Route>
          </Route>
        </Routes>
      </ProvedorDeAcesso>
    </BrowserRouter>
  )
}

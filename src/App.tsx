import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useAcesso } from './auth/contexto'
import { ehDev } from './auth/permissoes'
import { ProvedorDeAcesso } from './auth/ProvedorDeAcesso'
import { RotaProtegida } from './auth/RotaProtegida'
import { Casca } from './casca/Casca'
import { MolduraDaEntrada } from './casca/MolduraDaEntrada'
import { DefinirSenha } from './auth/DefinirSenha'
import { Entrar } from './auth/Entrar'
import { PaginaInicial } from './auth/PaginaInicial'
import { PerdiAutenticador } from './auth/PerdiAutenticador'
import { PaginaDeEstado } from './PaginaDeEstado'
import { PaginaNaoEncontrada } from './PaginaNaoEncontrada'
import { RotaDoPainel } from './paineis/registro'

const Guia = lazy(() => import('./guia/Guia').then((m) => ({ default: m.Guia })))
const FichaDoColaborador = lazy(() => import('./detalhe/FichaDoColaborador').then((m) => ({ default: m.FichaDoColaborador })))
const PaginaDoPedido = lazy(() => import('./detalhe/PaginaDoPedido').then((m) => ({ default: m.PaginaDoPedido })))
const PossoConfiar = lazy(() => import('./previsoes/PossoConfiar').then((m) => ({ default: m.PossoConfiar })))
const RotasDaAdministracao = lazy(() => import('./administracao/RotasDaAdministracao'))

// Só em desenvolvimento, e fora do pacote principal: no pacote de produção `import.meta.env.DEV`
// vira `false`, o empacotador descarta os dois e `scripts/conferir-pacote.ts` confere.
const Catalogo = import.meta.env.DEV ? lazy(() => import('./design/catalogo/Catalogo')) : null
const PreviaDaCasca = import.meta.env.DEV ? lazy(() => import('./casca/previa/PreviaDaCasca')) : null
const EstadosDoMotor = import.meta.env.DEV ? lazy(() => import('./paginas/EstadosDoMotor')) : null

/** O catálogo de componentes é do perfil desenvolvedor; os demais veem "sem permissão". */
function CatalogoDoDev() {
  const { permissoes } = useAcesso()
  return Catalogo ? <Catalogo podeVer={ehDev(permissoes?.permissoes)} /> : null
}

/** Os estados dos hooks do motor: página interna do perfil desenvolvedor (etapa 107). */
function EstadosDoMotorDoDev() {
  const { permissoes } = useAcesso()
  return EstadosDoMotor ? <EstadosDoMotor podeVer={ehDev(permissoes?.permissoes)} /> : null
}

const Carregando = () => <PaginaDeEstado aba="Carregando" tipo="carregando" titulo="Carregando a página" />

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
          <Route path="/entrar" element={<MolduraDaEntrada><Entrar /></MolduraDaEntrada>} />
          {/* Catálogo interno de componentes: só em desenvolvimento e só para o perfil desenvolvedor. */}
          <Route
            path="/dev/*"
            element={
              Catalogo ? (
                <Suspense fallback={<Carregando />}>
                  <Routes>
                    <Route path="componentes" element={<CatalogoDoDev />} />
                    <Route path="motor" element={<EstadosDoMotorDoDev />} />
                    <Route path="*" element={<PaginaNaoEncontrada />} />
                  </Routes>
                </Suspense>
              ) : (
                <PaginaNaoEncontrada />
              )
            }
          />
          <Route path="/entrar/perdi-o-autenticador" element={<MolduraDaEntrada><PerdiAutenticador /></MolduraDaEntrada>} />
          <Route path="/entrar/definir-senha" element={<MolduraDaEntrada><DefinirSenha /></MolduraDaEntrada>} />
          <Route element={<RotaProtegida />}>
            <Route element={<Casca />}>
              <Route index element={<PaginaInicial />} />
              <Route path="painel/:slug" element={<RotaProtegida painel="da-rota" />}>
                <Route index element={<RotaDoPainel />} />
              </Route>
              <Route path="guia" element={<Suspense fallback={<Carregando />}><Guia /></Suspense>} />
              <Route path="pessoa/:chave" element={<Suspense fallback={<Carregando />}><FichaDoColaborador /></Suspense>} />
              <Route path="pedido/:chave" element={<Suspense fallback={<Carregando />}><PaginaDoPedido /></Suspense>} />
              <Route path="previsoes/confianca" element={<Suspense fallback={<Carregando />}><PossoConfiar /></Suspense>} />
              <Route element={<RotaProtegida exigeAdministracao />}>
                <Route
                  path="administracao/*"
                  element={
                    <Suspense fallback={<Carregando />}>
                      <RotasDaAdministracao />
                    </Suspense>
                  }
                />
              </Route>
              <Route path="*" element={<PaginaNaoEncontrada />} />
            </Route>
          </Route>
        </Routes>
      </ProvedorDeAcesso>
    </BrowserRouter>
  )
}

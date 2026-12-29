import { Navigate, Route, Routes } from 'react-router-dom'
import { Administracao } from './Administracao'
import { Alertas } from './Alertas'
import { ChavesJuridicas } from './ChavesJuridicas'
import { Destinatarios } from './Destinatarios'
import { Historico } from './Historico'
import { Metas } from './Metas'
import { Parametros } from './Parametros'
import { Recuperacoes } from './Recuperacoes'
import { RegrasPosto } from './RegrasPosto'
import { Usuarios } from './Usuarios'

/** As nove telas. Ficam num pedaço à parte do pacote: só quem administra baixa. */
export default function RotasDaAdministracao() {
  return (
    <Routes>
      <Route element={<Administracao />}>
        <Route index element={<Navigate to="/administracao/parametros" replace />} />
        <Route path="parametros" element={<Parametros />} />
        <Route path="metas" element={<Metas />} />
        <Route path="alertas" element={<Alertas />} />
        <Route path="destinatarios" element={<Destinatarios />} />
        <Route path="tempo-fora" element={<RegrasPosto />} />
        <Route path="usuarios" element={<Usuarios />} />
        <Route path="chaves" element={<ChavesJuridicas />} />
        <Route path="recuperacao" element={<Recuperacoes />} />
        <Route path="historico" element={<Historico />} />
        <Route path="*" element={<Navigate to="/administracao/parametros" replace />} />
      </Route>
    </Routes>
  )
}

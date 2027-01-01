import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { lerTema, lerVidro } from './design/tema'
import { recarregarQuandoSairVersaoNova } from './versaoNova'
import { instalarCapturador } from './monitor/capturador'
import './index.css'

document.documentElement.dataset.tema = lerTema()
document.documentElement.dataset.vidro = lerVidro()

recarregarQuandoSairVersaoNova()
instalarCapturador({ rotaAtual: () => window.location.pathname })

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

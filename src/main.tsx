import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { lerTema, lerVidro } from './design/tema'
import { recarregarQuandoSairVersaoNova } from './versaoNova'
import './index.css'

document.documentElement.dataset.tema = lerTema()
document.documentElement.dataset.vidro = lerVidro()

recarregarQuandoSairVersaoNova()

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

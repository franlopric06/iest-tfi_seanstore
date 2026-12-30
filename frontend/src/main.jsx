import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'
import { registrarServiceWorker } from './utils/registrarServiceWorker.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Aplicación instalable: se registra cuando la página terminó de cargar, así
// no le saca velocidad a la primera carga.
window.addEventListener('load', () => registrarServiceWorker())

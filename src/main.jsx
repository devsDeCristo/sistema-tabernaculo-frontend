import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilos/index.css'
import App from './App.jsx'
import { AppProvider } from './contexto/AppContext.jsx'
import { marcarVisita } from './lib/movimento.js'

document.documentElement.classList.add('js')
marcarVisita()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
)

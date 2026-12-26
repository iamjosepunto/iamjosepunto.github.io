import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import "./i18n";

// El HTML trae ya el contenido, para los buscadores y para quien no tenga JavaScript.
// Aqui se vacia y se pinta la web viva, asi que se ve y arranca igual que siempre.
const contenedor = document.getElementById('root')!
contenedor.replaceChildren()
document.documentElement.classList.remove('arrancando')

createRoot(contenedor).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

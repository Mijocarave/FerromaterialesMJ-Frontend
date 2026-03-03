// Enciende la app y la inicializa

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client' // crea la raiz donde react vive 
import { BrowserRouter, Routes, Route } from 'react-router-dom' // react router permite navegar entre paginas sin recargar la pagina
import './index.css' // importa los estilos globales
import App from './App.tsx' // importa la app principal
import AdminView from './views/AdminView.tsx' // importa la vista de administrador de Ferromateriales MJ
import { AuthProvider } from './context/AuthContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/admin" element={<AdminView />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)

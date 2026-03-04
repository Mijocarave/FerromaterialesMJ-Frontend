// Enciende la app y la inicializa

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client' // crea la raiz donde react vive 
import { BrowserRouter, Routes, Route } from 'react-router-dom' // react router permite navegar entre paginas sin recargar la pagina
import './index.css' // importa los estilos globales
import App from './App.tsx' // importa la app principal
import AdminView from './views/AdminView.tsx' // importa la vista de administrador de Ferromateriales MJ
import AdminLoginPage from './views/AdminLoginPage.tsx' // login exclusivo para administradores
import AdminUsersView from './views/AdminUsersView.tsx' // gestión de usuarios admin
import AdminSalesView from './views/AdminSalesView.tsx' // registro de ventas
import ProtectedRoute from './components/ProtectedRoute.tsx' // protección de rutas admin
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<ProtectedRoute><AdminView /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute><AdminUsersView /></ProtectedRoute>} />
            <Route path="/admin/sales" element={<ProtectedRoute><AdminSalesView /></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  </StrictMode>,
)


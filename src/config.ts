// Configuración centralizada de la aplicación.
// Todas las URLs y configuraciones se leen de las variables de entorno.

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

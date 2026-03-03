// ProtectedRoute verifica que el usuario esté logueado como admin.
// Si no → redirige a /admin/login

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { user, token } = useAuth();

    if (!token || !user || (user.role !== 'admin' && user.role !== 'superadmin')) {
        return <Navigate to="/admin/login" replace />;
    }

    return <>{children}</>;
}

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = () => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) return <div>Cargando...</div>;
    
    // Si no está autenticado, redirigir a Login
    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};
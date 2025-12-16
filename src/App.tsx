import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import EquiposPage from './pages/EquiposPage';
import MantencionesPage from './pages/MantencionesPage';
import ReservasPage from './pages/ReservasPage';
import RequerimientosPage from './pages/RequerimientosPage';

const ProtectedRoute = ({ children }: { children: React.ReactElement }) => {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" />;
    return children;
};

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route index element={<EquiposPage />} />
                <Route path="mantenciones" element={<MantencionesPage />} />
                <Route path="reservas" element={<ReservasPage />} />
                <Route path="requerimientos" element={<RequerimientosPage />} />
            </Route>
        </Routes>
    );
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
};

export default App;
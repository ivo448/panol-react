import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';

// Importar Páginas
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EquiposPage from './pages/EquiposPage';
import ReservasPage from './pages/ReservasPage';
import MantencionesPage from './pages/MantencionesPage';
import RequerimientosPage from './pages/RequerimientosPage';

// Si aun no tienes UsuariosPage, crea un archivo vacío o comenta la línea
// import UsuariosPage from './pages/UsuariosPage'; 

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Ruta Pública: Login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rutas Protegidas (Requieren Login) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              {/* Aquí definimos las URLs de tu app */}
              <Route path="/" element={<DashboardPage />} />
              <Route path="/equipos" element={<EquiposPage />} />
              <Route path="/reservas" element={<ReservasPage />} />
              <Route path="/mantenciones" element={<MantencionesPage />} />
              <Route path="/requerimientos" element={<RequerimientosPage />} />
              
              {/* <Route path="/usuarios" element={<UsuariosPage />} /> */}
            </Route>
          </Route>

          {/* Ruta para capturar errores 404 (cualquier cosa no definida redirige al inicio) */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
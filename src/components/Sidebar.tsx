import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { 
    LayoutDashboard, 
    Package, 
    Calendar, 
    Wrench, 
    FileText, 
    LogOut, 
    ShieldCheck 
} from 'lucide-react';

const Sidebar: React.FC = () => {
    const { logout } = useAuth();
    const { can } = usePermissions();

    // Estilo activos vs inactivos
    const linkClasses = ({ isActive }: { isActive: boolean }) => `
        flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
        ${isActive 
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50 font-medium' 
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }
    `;

    return (
        <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col fixed left-0 top-0 z-50 border-r border-slate-800">
            <div className="p-6 flex items-center gap-3 border-b border-slate-800">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">
                    P
                </div>
                <div>
                    <h1 className="font-bold text-lg tracking-tight">Pañol INACAP</h1>
                    <p className="text-xs text-slate-500">Gestión de Equipos</p>
                </div>
            </div>

            {/* Navegación */}
            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                
                {/* 1. DASHBOARD */}
                <NavLink to="/" className={linkClasses}>
                    <LayoutDashboard size={20} />
                    <span>Inicio</span>
                </NavLink>

                {/* 2. EQUIPOS */}
                <NavLink to="/equipos" className={linkClasses}>
                    <Package size={20} />
                    <span>Inventario</span>
                </NavLink>

                {/* 3. RESERVAS */}
                <NavLink to="/reservas" className={linkClasses}>
                    <Calendar size={20} />
                    <span>Reservas</span>
                </NavLink>

                {/* 4. MANTENCIONES */}
                {/* Necesita 'view_mantencion' en Django */}
                {can('app.view_mantencion') && (
                    <NavLink to="/mantenciones" className={linkClasses}>
                        <Wrench size={20} />
                        <span>Mantenciones</span>
                    </NavLink>
                )}

                {/* 5. REQUERIMIENTOS (Solicitudes) */}
                {/* Visible si puede agregar (Profe) o ver (Admin) */}
                {(can('app.add_requerimiento') || can('app.view_requerimiento')) && (
                    <NavLink to="/requerimientos" className={linkClasses}>
                        <FileText size={20} />
                        <span>Solicitudes</span>
                    </NavLink>
                )}

                {/* 6. USUARIOS (Admin) */}
                {/* Solo si puede ver usuarios */}
                {can('auth.view_user') && (
                    <div className="pt-4 mt-4 border-t border-slate-800">
                        <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                            Administración
                        </p>
                        <NavLink to="/usuarios" className={linkClasses}>
                            <ShieldCheck size={20} />
                            <span>Usuarios</span>
                        </NavLink>
                    </div>
                )}
            </nav>

            {/* Footer / Logout */}
            <div className="p-4 border-t border-slate-800">
                <button 
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-xl transition-all"
                >
                    <LogOut size={20} />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
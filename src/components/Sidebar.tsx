import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Wrench, CalendarDays, LogOut, UserCircle, FileQuestion } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar: React.FC = () => {
    const { user, logout } = useAuth();
    
    const navClass = ({ isActive }: { isActive: boolean }) => 
        `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
        }`;

    return (
        <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full">
            <div className="p-6 border-b border-slate-800">
                <h1 className="text-xl font-bold tracking-wider">PAÑOL INACAP</h1>
                <p className="text-xs text-slate-400 mt-1">Gestión de Activos</p>
            </div>
            
            <nav className="flex-1 p-4 space-y-2">
                <NavLink to="/" className={navClass}>
                    <LayoutDashboard size={20} />
                    <span>Equipos</span>
                </NavLink>
                <NavLink to="/reservas" className={navClass}>
                    <CalendarDays size={20} />
                    <span>Reservas</span>
                </NavLink>
                <NavLink to="/requerimientos" className={navClass}>
                    <FileQuestion size={20} />
                    <span>Solicitudes</span>
                </NavLink>
                <NavLink to="/mantenciones" className={navClass}>
                    <Wrench size={20} />
                    <span>Mantenciones</span>
                </NavLink>
            </nav>

            <div className="p-4 border-t border-slate-800">
                {user && (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800 mb-4">
                        <UserCircle className="text-slate-400" />
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium truncate">{user.first_name}</p>
                            <p className="text-xs text-slate-400 truncate">{user.rol}</p>
                        </div>
                    </div>
                )}
                <button 
                    onClick={logout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 transition-colors text-sm"
                >
                    <LogOut size={16} />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
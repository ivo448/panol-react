import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePermissions } from '../hooks/usePermissions';
import { useAuth } from '../context/AuthContext';
import { getMantenciones } from '../services/api';
import type { Mantencion } from '../types';
import { 
    LayoutDashboard, 
    Package, 
    Calendar, 
    Wrench, 
    FileText, 
    PlusCircle,
    Clock,
    AlertCircle
} from 'lucide-react';

const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    const { can } = usePermissions();
    const navigate = useNavigate();

    // Estado para el widget de próximas mantenciones
    const [proximas, setProximas] = useState<Mantencion[]>([]);

    useEffect(() => {
        // Cargar widget solo si tiene permisos de ver mantenciones
        if (can('app.view_mantencion')) {
            loadWidgetData();
        }
    }, [can]);

    const loadWidgetData = async () => {
        try {
            const data = await getMantenciones();
            // Filtra las NO finalizadas, ordena por fecha y toma las 5 primeras
            const pendientes = data
                .filter(m => m.estado !== 'FINALIZADA')
                .sort((a, b) => new Date(a.fecha_programada).getTime() - new Date(b.fecha_programada).getTime())
                .slice(0, 5);
            setProximas(pendientes);
        } catch (error) {
            console.error("Error cargando widget dashboard", error);
        }
    };

    return (
        <div className="space-y-8">
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold mb-2">
                        Hola, <span className="text-blue-400">{user?.first_name || user?.username}</span>
                    </h1>
                    <p className="text-slate-300">Bienvenido al Panel de Control de Pañol INACAP.</p>
                </div>
                <LayoutDashboard className="absolute right-0 bottom-0 text-slate-700 opacity-20 -mr-6 -mb-6" size={180} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* 1. INVENTARIO */}
                <div 
                    onClick={() => navigate('/equipos')}
                    className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                            <Package className="text-blue-600" size={24} />
                        </div>
                    </div>
                    <h3 className="font-bold text-gray-800">Inventario</h3>
                    <p className="text-sm text-gray-500 mt-1">Ver catálogo de equipos</p>
                </div>

                {/* 2. RESERVAS */}
                <div 
                    onClick={() => navigate('/reservas')}
                    className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-indigo-50 rounded-xl group-hover:bg-indigo-100 transition-colors">
                            <Calendar className="text-indigo-600" size={24} />
                        </div>
                    </div>
                    <h3 className="font-bold text-gray-800">Mis Reservas</h3>
                    <p className="text-sm text-gray-500 mt-1">Gestionar préstamos</p>
                </div>

                {/* 3. MANTENCIONES con permisos*/}
                {can('app.view_mantencion') && (
                    <div 
                        onClick={() => navigate('/mantenciones')}
                        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-orange-50 rounded-xl group-hover:bg-orange-100 transition-colors">
                                <Wrench className="text-orange-600" size={24} />
                            </div>
                            {proximas.length > 0 && (
                                <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                                    {proximas.length} Pendientes
                                </span>
                            )}
                        </div>
                        <h3 className="font-bold text-gray-800">Mantenciones</h3>
                        <p className="text-sm text-gray-500 mt-1">Equipos en taller</p>
                    </div>
                )}

                {/* 4. SOLICITUDES con permisos */}
                {(can('app.add_requerimiento') || can('app.view_requerimiento')) && (
                    <div 
                        onClick={() => navigate('/requerimientos')}
                        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors">
                                <FileText className="text-emerald-600" size={24} />
                            </div>
                            {can('app.add_requerimiento') && <PlusCircle size={18} className="text-emerald-500" />}
                        </div>
                        <h3 className="font-bold text-gray-800">Solicitar Compra</h3>
                        <p className="text-sm text-gray-500 mt-1">Nuevos requerimientos</p>
                    </div>
                )}
            </div>

            {/* --- WIDGET OPERATIVO Pañoleros/Admin --- */}
            {can('app.view_mantencion') && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                            <AlertCircle size={20} className="text-orange-500" />
                            Atención Requerida: Próximas Mantenciones
                        </h3>
                        <button 
                            onClick={() => navigate('/mantenciones')}
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium hover:underline"
                        >
                            Ver todas
                        </button>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-600">
                            <thead className="bg-gray-50 text-gray-700 font-semibold uppercase tracking-wider text-xs">
                                <tr>
                                    <th className="p-4">Fecha Programada</th>
                                    <th className="p-4">Equipo</th>
                                    <th className="p-4">Estado</th>
                                    <th className="p-4">Motivo</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {proximas.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-gray-400">
                                            <div className="flex flex-col items-center gap-2">
                                                <CheckCircleIcon /> 
                                                <span>¡Excelente! No hay mantenciones pendientes próximamente.</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    proximas.map(m => (
                                        <tr key={m.id} className="hover:bg-orange-50/30 transition-colors">
                                            <td className="p-4 whitespace-nowrap font-medium text-orange-700 flex items-center gap-2">
                                                <Clock size={16} /> {m.fecha_programada}
                                            </td>
                                            <td className="p-4 font-bold text-gray-800">
                                                {m.equipo_nombre}
                                            </td>
                                            <td className="p-4">
                                                <span className={`text-xs px-2 py-1 rounded font-bold ${
                                                    m.estado === 'EN_PROCESO' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {m.estado.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="p-4 text-gray-500 truncate max-w-xs">
                                                {m.descripcion}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

const CheckCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export default DashboardPage;
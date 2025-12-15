import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LayoutDashboard, 
  CalendarDays, 
  Wrench, 
  Search, 
  LogOut, 
  UserCircle,
  PlusCircle,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

// Definición de Interfaces (Tipos de datos según tu API Django)
interface Equipo {
  id: number;
  nombre: string;
  marca: string;
  modelo: string;
  categoria: number;
  categoria_nombre: string;
  estado: 'DISPONIBLE' | 'PRESTAMO' | 'MANTENCION' | 'BAJA';
  fecha_ingreso: string;
  observaciones?: string;
}

interface Mantencion {
  id: number;
  equipo: number;
  equipo_nombre: string;
  fecha_programada: string;
  descripcion: string;
  estado: 'PENDIENTE' | 'EN_PROCESO' | 'REALIZADA' | 'CANCELADA';
  creado_en: string;
}

// Configuración base de Axios
const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1'
});

const App: React.FC = () => {
  // Estados con tipado explícito o inferido
  const [activeTab, setActiveTab] = useState<'equipos' | 'reservas' | 'mantenciones'>('equipos');
  const [userRole, setUserRole] = useState<'PROFESOR' | 'PANOLERO'>('PROFESOR');
  
  // Estados de datos tipados con las interfaces
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [mantenciones, setMantenciones] = useState<Mantencion[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Efecto para cargar datos según la pestaña
  useEffect(() => {
    if (activeTab === 'equipos') fetchEquipos();
    if (activeTab === 'mantenciones') fetchMantenciones();
  }, [activeTab]);

  const fetchEquipos = async () => {
    setLoading(true);
    try {
      const response = await api.get<Equipo[]>('/equipos/');
      setEquipos(response.data);
    } catch (error) {
      console.error("Error al cargar equipos", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMantenciones = async () => {
    setLoading(true);
    try {
      const response = await api.get<Mantencion[]>('/mantenciones/');
      setMantenciones(response.data);
    } catch (error) {
      console.error("Error al cargar mantenciones", error);
    } finally {
      setLoading(false);
    }
  };

  // Renderizado de tarjetas de equipos
  const renderEquipos = () => {
    const filteredEquipos = equipos.filter(eq => 
      eq.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.marca.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Inventario de Equipos</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text"
              placeholder="Buscar equipo..."
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-10">Cargando inventario...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEquipos.map(equipo => (
              <div key={equipo.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-gray-800">{equipo.nombre}</h3>
                    <p className="text-sm text-gray-500">{equipo.marca} - {equipo.modelo}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium 
                    ${equipo.estado === 'DISPONIBLE' ? 'bg-green-100 text-green-700' : 
                      equipo.estado === 'MANTENCION' ? 'bg-orange-100 text-orange-700' : 
                      'bg-blue-100 text-blue-700'}`}>
                    {equipo.estado}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600 mb-4">
                  <p>Categoría: <span className="font-medium">{equipo.categoria_nombre}</span></p>
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                  {equipo.estado === 'DISPONIBLE' && (
                    <button 
                      onClick={() => alert(`Reservando ${equipo.nombre}...`)}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      Reservar
                    </button>
                  )}
                  {userRole === 'PANOLERO' && (
                    <button className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors">
                      <Wrench size={20} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Renderizado de Mantenciones (Solo Pañoleros)
  const renderMantenciones = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Próximas Mantenciones</h2>
        <button className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors">
          <PlusCircle size={20} />
          <span>Nueva Mantención</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Equipo</th>
              <th className="p-4 font-semibold text-gray-600">Fecha Programada</th>
              <th className="p-4 font-semibold text-gray-600">Descripción</th>
              <th className="p-4 font-semibold text-gray-600">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {mantenciones.map(m => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-800">{m.equipo_nombre}</td>
                <td className="p-4 text-gray-600">{m.fecha_programada}</td>
                <td className="p-4 text-gray-600">{m.descripcion}</td>
                <td className="p-4">
                  <span className={`flex items-center gap-1 text-sm font-medium
                    ${m.estado === 'PENDIENTE' ? 'text-orange-600' : 'text-green-600'}`}>
                    {m.estado === 'PENDIENTE' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                    {m.estado}
                  </span>
                </td>
              </tr>
            ))}
            {mantenciones.length === 0 && !loading && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-500">
                  No hay mantenciones programadas próximamente.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      {/* Sidebar de Navegación */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold tracking-wider">PAÑOL APP</h1>
          <p className="text-xs text-slate-400 mt-1">Inacap Informática</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('equipos')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'equipos' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <LayoutDashboard size={20} />
            <span>Equipos</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('reservas')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'reservas' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <CalendarDays size={20} />
            <span>Mis Reservas</span>
          </button>

          {userRole === 'PANOLERO' && (
            <button 
              onClick={() => setActiveTab('mantenciones')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'mantenciones' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <Wrench size={20} />
              <span>Mantenciones</span>
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800 mb-4">
            <UserCircle className="text-slate-400" />
            <div>
              <p className="text-sm font-medium">{userRole === 'PROFESOR' ? 'Juan Pérez' : 'Admin Pañol'}</p>
              <p className="text-xs text-slate-400">{userRole}</p>
            </div>
          </div>
          
          {/* Botón temporal para simular cambio de rol */}
          <button 
            onClick={() => setUserRole(prev => prev === 'PROFESOR' ? 'PANOLERO' : 'PROFESOR')}
            className="w-full text-xs text-center text-slate-500 hover:text-white mb-4"
          >
            (Cambiar Rol Simulado)
          </button>

          <button className="w-full flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 transition-colors text-sm">
            <LogOut size={16} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Área Principal de Contenido */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'equipos' && renderEquipos()}
        {activeTab === 'mantenciones' && renderMantenciones()}
        {activeTab === 'reservas' && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <CalendarDays size={64} className="mb-4 text-gray-300" />
            <p className="text-xl">Módulo de Reservas en construcción</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
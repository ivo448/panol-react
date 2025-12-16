import React, { useEffect, useState } from 'react';
import { Wrench, CheckCircle, X, Clock, Plus, AlertTriangle } from 'lucide-react';
// IMPORTANTE: Importamos createMantencion y getEquipos
import { getMantenciones, updateMantencion, createMantencion, getEquipos } from '../services/api'; 
import { usePermissions } from '../hooks/usePermissions';
import type { Mantencion, Equipo } from '../types';

const MantencionesPage: React.FC = () => {
    const { can, user } = usePermissions();
    
    // Listas de datos
    const [mantenciones, setMantenciones] = useState<Mantencion[]>([]);
    const [equipos, setEquipos] = useState<Equipo[]>([]); // Necesario para el dropdown
    const [loading, setLoading] = useState(true);
    
    // --- MODAL FINALIZAR (El que ya teníamos) ---
    const [isFinalizarOpen, setIsFinalizarOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [fechaProxima, setFechaProxima] = useState('');

    // --- MODAL CREAR (NUEVO) ---
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newMantencion, setNewMantencion] = useState({
        equipo: '', // ID del equipo
        fecha_programada: new Date().toISOString().split('T')[0], // Hoy por defecto
        descripcion: ''
    });

    useEffect(() => {
        if (user && can('app.view_mantencion')) {
            loadAllData();
        } else {
            setLoading(false);
        }
    }, [user]);

    const loadAllData = async () => {
        try {
            // Cargamos mantenciones Y equipos en paralelo
            const [dataMantenciones, dataEquipos] = await Promise.all([
                getMantenciones(),
                getEquipos()
            ]);
            setMantenciones(dataMantenciones);
            setEquipos(dataEquipos);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // --- LÓGICA DE CREACIÓN ---
    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createMantencion({
                equipo: parseInt(newMantencion.equipo),
                fecha_programada: newMantencion.fecha_programada,
                descripcion: newMantencion.descripcion,
                estado: 'PENDIENTE'
            });
            setIsCreateOpen(false);
            setNewMantencion({ equipo: '', fecha_programada: '', descripcion: '' }); // Reset
            loadAllData(); // Recargar lista
            alert('Nueva mantención creada exitosamente');
        } catch (error) {
            alert('Error al crear. Verifica que seleccionaste un equipo.');
        }
    };

    // --- LÓGICA DE FINALIZACIÓN (La que ya tenías) ---
    const openFinalizarModal = (id: number) => {
        setSelectedId(id);
        const today = new Date();
        today.setMonth(today.getMonth() + 6);
        setFechaProxima(today.toISOString().split('T')[0]);
        setIsFinalizarOpen(true);
    };

    const handleFinalizar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedId) return;
        try {
            await updateMantencion(selectedId, {
                estado: 'FINALIZADA',
                nueva_fecha_programada: fechaProxima
            });
            setIsFinalizarOpen(false);
            loadAllData();
            alert("Mantención finalizada.");
        } catch (error) { alert('Error al finalizar.'); }
    };

    if (!can('app.view_mantencion')) return <div className="p-8 text-center text-red-500">Acceso Denegado</div>;
    if (loading) return <div className="p-8 text-center">Cargando...</div>;

    return (
        <div className="space-y-6">
            {/* HEADER CON BOTÓN DE CREAR */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-gray-800">
                    <Wrench className="text-orange-600" /> Gestión de Mantenciones
                </h2>
                
                {/* BOTÓN NUEVO (Solo si tiene permiso 'add') */}
                {can('app.add_mantencion') && (
                    <button 
                        onClick={() => setIsCreateOpen(true)}
                        className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-700 transition-colors shadow-lg shadow-orange-600/30"
                    >
                        <Plus size={20} /> Nueva Mantención
                    </button>
                )}
            </div>

            {/* LISTA DE MANTENCIONES */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {mantenciones.map(m => (
                    <div key={m.id} className={`p-5 rounded-xl border border-l-4 shadow-sm bg-white 
                        ${m.estado === 'FINALIZADA' ? 'border-l-green-500 opacity-60' : 'border-l-orange-500'}`}>
                        
                        <div className="flex justify-between items-start mb-3">
                            <h3 className="font-bold text-gray-800 text-lg">{m.equipo_nombre}</h3>
                            <span className={`text-xs px-2 py-1 rounded font-bold ${
                                m.estado === 'FINALIZADA' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                                {m.estado}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2 flex items-center gap-2">
                            <Clock size={14} /> {m.fecha_programada}
                        </p>
                        <p className="text-sm text-gray-500 italic bg-gray-50 p-2 rounded border border-gray-100">
                            {m.descripcion}
                        </p>

                        {m.estado !== 'FINALIZADA' && can('app.change_mantencion') && (
                            <button 
                                onClick={() => openFinalizarModal(m.id)}
                                className="mt-3 w-full border border-green-600 text-green-700 hover:bg-green-50 py-2 px-4 rounded-lg flex items-center justify-center gap-2 text-sm font-medium"
                            >
                                <CheckCircle size={16} /> Finalizar
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {/* --- MODAL 1: CREAR NUEVA MANTENCIÓN --- */}
            {isCreateOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">Nueva Mantención</h3>
                            <button onClick={() => setIsCreateOpen(false)}><X size={24} className="text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Equipo Afectado</label>
                                <select 
                                    className="w-full border rounded-lg p-2 bg-white"
                                    value={newMantencion.equipo}
                                    onChange={e => setNewMantencion({...newMantencion, equipo: e.target.value})}
                                    required
                                >
                                    <option value="">-- Selecciona un equipo --</option>
                                    {equipos.map(eq => (
                                        <option key={eq.id} value={eq.id}>{eq.nombre} (ID: {eq.id})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Fecha Programada</label>
                                <input 
                                    type="date" 
                                    className="w-full border rounded-lg p-2"
                                    value={newMantencion.fecha_programada}
                                    onChange={e => setNewMantencion({...newMantencion, fecha_programada: e.target.value})}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Descripción del Problema</label>
                                <textarea 
                                    className="w-full border rounded-lg p-2 h-24"
                                    placeholder="Ej: El cable de alimentación hace falso contacto..."
                                    value={newMantencion.descripcion}
                                    onChange={e => setNewMantencion({...newMantencion, descripcion: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                                <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">Crear Orden</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL 2: FINALIZAR (El de siempre) --- */}
            {isFinalizarOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Finalizar y Re-Agendar</h3>
                        <form onSubmit={handleFinalizar}>
                            <div className="bg-blue-50 text-blue-800 p-3 rounded mb-4 text-sm flex gap-2">
                                <AlertTriangle size={16} />
                                <p>El equipo quedará DISPONIBLE y se creará una mantención futura.</p>
                            </div>
                            <label className="block text-sm font-bold mb-2">Próxima Revisión</label>
                            <input 
                                type="date"
                                className="w-full border rounded-lg p-2 mb-6"
                                value={fechaProxima}
                                onChange={e => setFechaProxima(e.target.value)}
                                required
                            />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setIsFinalizarOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Confirmar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MantencionesPage;
import React, { useEffect, useState } from 'react';
import { Search, Box, Plus, Trash2, X, AlertCircle } from 'lucide-react';
import { getEquipos, deleteEquipo, createEquipo, getCategorias } from '../services/api'; 
import { usePermissions } from '../hooks/usePermissions';
import type { Equipo, Categoria } from '../types';

const EquiposPage: React.FC = () => {
    const { can } = usePermissions();
    
    // Estados de Datos
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState(true);

    // Estados de Interfaz
    const [searchTerm, setSearchTerm] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('TODOS');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Estado para el Formulario de Nuevo Equipo
    const [newEquipo, setNewEquipo] = useState({
        nombre: '',
        marca: '',
        modelo: '',
        estado: 'DISPONIBLE',
        categoria: '', // Guardará el ID como string temporalmente
        observaciones: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            // Cargamos Equipos y Categorías al mismo tiempo
            const [dataEquipos, dataCategorias] = await Promise.all([
                getEquipos(),
                getCategorias()
            ]);
            setEquipos(dataEquipos);
            setCategorias(dataCategorias);
        } catch (error) {
            console.error("Error cargando datos:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Estás seguro de eliminar este equipo?')) return;
        try {
            await deleteEquipo(id);
            setEquipos(prev => prev.filter(e => e.id !== id));
        } catch (error) {
            alert('No tienes permiso o el equipo tiene reservas activas.');
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validación básica
        if (!newEquipo.categoria) {
            alert("Por favor selecciona una categoría.");
            return;
        }

        try {
            await createEquipo({
                ...newEquipo,
                categoria: parseInt(newEquipo.categoria) // Convertimos string a número para el Backend
            } as any); // "as any" es un truco rápido para evitar pelear con tipos estrictos aquí
            
            setIsModalOpen(false);
            setNewEquipo({ nombre: '', marca: '', modelo: '', estado: 'DISPONIBLE', categoria: '', observaciones: '' }); // Limpiar form
            loadData(); // Recargar lista
            alert("Equipo creado exitosamente.");
        } catch (error) {
            console.error(error);
            alert("Error al crear. Revisa la consola.");
        }
    };

    // Filtros de búsqueda local
    const filtered = equipos.filter(e => {
        const matchesSearch = e.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              e.marca.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesState = filtroEstado === 'TODOS' ? true : e.estado === filtroEstado;
        return matchesSearch && matchesState;
    });

    const getBadgeColor = (estado: string) => {
        switch (estado) {
            case 'DISPONIBLE': return 'bg-green-100 text-green-800';
            case 'PRESTAMO': return 'bg-blue-100 text-blue-800';
            case 'MANTENCION': return 'bg-orange-100 text-orange-800';
            default: return 'bg-red-100 text-red-800';
        }
    };

    if (loading) return <div className="p-8 text-center">Cargando inventario...</div>;

    return (
        <div className="space-y-6">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <Box className="text-blue-600" /> Inventario
                </h2>
                
                {can('app.add_equipo') && (
                    <button 
                        onClick={() => setIsModalOpen(true)} 
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-600/30 transition-all"
                    >
                        <Plus size={18} /> Nuevo Equipo
                    </button>
                )}
            </div>

            {/* BARRA DE BÚSQUEDA Y FILTROS */}
            <div className="flex gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre, marca..." 
                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <select 
                    className="border rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                    value={filtroEstado}
                    onChange={e => setFiltroEstado(e.target.value)}
                >
                    <option value="TODOS">Todos los Estados</option>
                    <option value="DISPONIBLE">Disponibles</option>
                    <option value="PRESTAMO">En Préstamo</option>
                    <option value="MANTENCION">En Mantención</option>
                </select>
            </div>

            {/* GRILLA DE EQUIPOS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map(eq => (
                    <div key={eq.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative group hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-lg text-gray-800">{eq.nombre}</h3>
                            <span className={`px-2 py-1 text-xs rounded-full font-bold ${getBadgeColor(eq.estado)}`}>
                                {eq.estado}
                            </span>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                            <p>Marca: <span className="font-medium">{eq.marca}</span></p>
                            <p>Modelo: <span className="font-medium">{eq.modelo}</span></p>
                            <p>Categoría: <span className="font-medium text-blue-600">{eq.categoria_nombre || 'N/A'}</span></p>
                        </div>
                        
                        {/* Botón Eliminar (Solo visible si tiene permiso) */}
                        {can('app.delete_equipo') && (
                            <div className="mt-4 pt-4 border-t flex justify-end">
                                <button 
                                    onClick={() => handleDelete(eq.id)} 
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Eliminar Equipo"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* --- MODAL DE CREACIÓN --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-800">Registrar Nuevo Equipo</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        {categorias.length === 0 && (
                            <div className="bg-yellow-50 text-yellow-800 p-3 rounded mb-4 text-sm flex gap-2">
                                <AlertCircle size={16} />
                                <span>No hay categorías creadas. Ve al Admin de Django y crea una primero.</span>
                            </div>
                        )}

                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Nombre</label>
                                    <input required className="w-full border p-2 rounded-lg" value={newEquipo.nombre} onChange={e => setNewEquipo({...newEquipo, nombre: e.target.value})} placeholder="Ej: Taladro Percutor" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Marca</label>
                                    <input required className="w-full border p-2 rounded-lg" value={newEquipo.marca} onChange={e => setNewEquipo({...newEquipo, marca: e.target.value})} placeholder="Ej: Bosch" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Modelo</label>
                                    <input required className="w-full border p-2 rounded-lg" value={newEquipo.modelo} onChange={e => setNewEquipo({...newEquipo, modelo: e.target.value})} placeholder="Ej: GSB 13 RE" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Categoría</label>
                                    <select 
                                        required 
                                        className="w-full border p-2 rounded-lg bg-white"
                                        value={newEquipo.categoria}
                                        onChange={e => setNewEquipo({...newEquipo, categoria: e.target.value})}
                                    >
                                        <option value="">-- Seleccionar --</option>
                                        {categorias.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Estado Inicial</label>
                                <select 
                                    className="w-full border p-2 rounded-lg bg-white"
                                    value={newEquipo.estado}
                                    onChange={e => setNewEquipo({...newEquipo, estado: e.target.value})}
                                >
                                    <option value="DISPONIBLE">Disponible</option>
                                    <option value="MANTENCION">En Mantención</option>
                                    <option value="BAJA">De Baja</option>
                                </select>
                            </div>

                            <div className="flex gap-3 justify-end pt-4 border-t">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">Guardar Equipo</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EquiposPage;
import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { getEquipos } from '../services/api';
import type { Equipo } from '../types';

const EquiposPage: React.FC = () => {
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await getEquipos();
            setEquipos(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filtered = equipos.filter(e => 
        e.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.marca.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div>Cargando...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Inventario</h2>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Buscar..." 
                        className="pl-10 pr-4 py-2 border rounded-lg"
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map(eq => (
                    <div key={eq.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between mb-4">
                            <h3 className="font-bold text-lg">{eq.nombre}</h3>
                            <span className={`px-2 py-1 text-xs rounded-full ${eq.estado === 'DISPONIBLE' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
                                {eq.estado}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500">{eq.marca} {eq.modelo}</p>
                        <p className="text-sm text-gray-500 mt-1">Ubicación: {eq.categoria_nombre}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default EquiposPage;
import React, { useEffect, useState } from 'react';
import { getRequerimientos, createRequerimiento } from '../services/api';
import type { Requerimiento } from '../types';
import { useAuth } from '../context/AuthContext';
import { Send, FileText } from 'lucide-react';

const RequerimientosPage: React.FC = () => {
    const { user } = useAuth();
    const [requerimientos, setRequerimientos] = useState<Requerimiento[]>([]);
    const [descripcion, setDescripcion] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        getRequerimientos().then(setRequerimientos);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        
        await createRequerimiento({
            usuario: user.id,
            descripcion,
            estado: 'PENDIENTE'
        });
        setDescripcion('');
        loadData();
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-6">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <Send size={20} className="text-blue-600" />
                        Nuevo Requerimiento
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">¿Falta algo en el pañol? Solicítalo aquí.</p>
                    <form onSubmit={handleSubmit}>
                        <textarea
                            className="w-full border p-3 rounded-lg mb-4 h-32 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Ej: Necesitamos 5 cables HDMI de 3 metros..."
                            value={descripcion}
                            onChange={e => setDescripcion(e.target.value)}
                            required
                        />
                        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                            Enviar Solicitud
                        </button>
                    </form>
                </div>
            </div>

            <div className="md:col-span-2 space-y-4">
                <h2 className="text-2xl font-bold text-gray-800">Historial de Solicitudes</h2>
                {requerimientos.map(req => (
                    <div key={req.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-xs text-gray-400">
                                {new Date(req.fecha_solicitud).toLocaleDateString()}
                            </span>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                                req.estado === 'PENDIENTE' ? 'bg-yellow-100 text-yellow-800' :
                                req.estado === 'COMPLETADO' ? 'bg-green-100 text-green-800' :
                                'bg-gray-100 text-gray-800'
                            }`}>
                                {req.estado}
                            </span>
                        </div>
                        <p className="text-gray-700">{req.descripcion}</p>
                        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                            <FileText size={16} />
                            <span>Solicitado por: {req.usuario_nombre}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RequerimientosPage;
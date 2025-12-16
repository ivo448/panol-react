import React, { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { getMantenciones } from '../services/api';
import type { Mantencion } from '../types';

const MantencionesPage: React.FC = () => {
    const [mantenciones, setMantenciones] = useState<Mantencion[]>([]);

    useEffect(() => {
        getMantenciones().then(setMantenciones);
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Plan de Mantención</h2>
                <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg">
                    <PlusCircle size={20} /> Nueva
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-4">Equipo</th>
                            <th className="p-4">Fecha</th>
                            <th className="p-4">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {mantenciones.map(m => (
                            <tr key={m.id}>
                                <td className="p-4">{m.equipo_nombre}</td>
                                <td className="p-4">{m.fecha_programada}</td>
                                <td className="p-4">{m.estado}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MantencionesPage;
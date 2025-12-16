import React, { useEffect, useState } from 'react';
import { getReservas, createReserva, getEquipos } from '../services/api';
import type { Reserva, Equipo } from '../types';
import { useAuth } from '../context/AuthContext';
import { Plus } from 'lucide-react';

const ReservasPage: React.FC = () => {
    const { user } = useAuth();
    const [reservas, setReservas] = useState<Reserva[]>([]);
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [showModal, setShowModal] = useState(false);
    
    // Formulario
    const [selectedEquipo, setSelectedEquipo] = useState('');
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [resData, eqData] = await Promise.all([getReservas(), getEquipos()]);
        setReservas(resData);
        setEquipos(eqData.filter(e => e.estado === 'DISPONIBLE'));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        
        try {
            await createReserva({
                usuario: user.id,
                equipo: parseInt(selectedEquipo),
                fecha_inicio: new Date(fechaInicio).toISOString(),
                fecha_fin: new Date(fechaFin).toISOString(),
                estado: 'PENDIENTE'
            });
            setShowModal(false);
            loadData();
        } catch (error) {
            console.error("Error al crear reserva", error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Mis Reservas</h2>
                <button 
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    <Plus size={20} /> Nueva Reserva
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-4">Equipo</th>
                            <th className="p-4">Desde</th>
                            <th className="p-4">Hasta</th>
                            <th className="p-4">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {reservas.map(r => (
                            <tr key={r.id}>
                                <td className="p-4 font-medium">{r.equipo_nombre}</td>
                                <td className="p-4 text-sm text-gray-600">{new Date(r.fecha_inicio).toLocaleDateString()}</td>
                                <td className="p-4 text-sm text-gray-600">{new Date(r.fecha_fin).toLocaleDateString()}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 text-xs rounded-full font-medium
                                        ${r.estado === 'CONFIRMADA' ? 'bg-green-100 text-green-700' : 
                                          r.estado === 'PENDIENTE' ? 'bg-orange-100 text-orange-700' : 
                                          'bg-red-100 text-red-700'}`}>
                                        {r.estado}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h3 className="text-xl font-bold mb-4">Solicitar Equipo</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Equipo Disponible</label>
                                <select 
                                    className="w-full border p-2 rounded-lg"
                                    value={selectedEquipo}
                                    onChange={e => setSelectedEquipo(e.target.value)}
                                    required
                                >
                                    <option value="">Seleccione...</option>
                                    {equipos.map(e => (
                                        <option key={e.id} value={e.id}>{e.nombre} - {e.marca}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Inicio</label>
                                    <input 
                                        type="datetime-local" 
                                        className="w-full border p-2 rounded-lg"
                                        onChange={e => setFechaInicio(e.target.value)}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Fin</label>
                                    <input 
                                        type="datetime-local" 
                                        className="w-full border p-2 rounded-lg"
                                        onChange={e => setFechaFin(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2 justify-end mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Solicitar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReservasPage;
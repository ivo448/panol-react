import React, { useEffect, useState } from 'react';
import { Calendar, Trash2, Clock, User as UserIcon, AlertCircle } from 'lucide-react';
import { getReservas, deleteReserva } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import type { Reserva } from '../types';

const ReservasPage: React.FC = () => {
    const { user } = useAuth();
    const { can } = usePermissions();
    const [reservas, setReservas] = useState<Reserva[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const data = await getReservas();
            setReservas(data);
        } catch (err) { 
            console.error(err); 
        } finally { 
            setLoading(false); 
        }
    };

    const handleCancel = async (id: number) => {
        if (!confirm('¿Cancelar reserva?')) return;
        try {
            await deleteReserva(id);
            setReservas(prev => prev.filter(r => r.id !== id));
        } catch (err) { alert('Error al cancelar.'); }
    };

    const canDelete = (reserva: Reserva) => {
        // Asegúrate que el string del permiso coincida con tu app (ej: 'app.delete_reserva' o 'panol.delete_reserva')
        if (can('app.delete_reserva')) return true;
        return user?.id === reserva.usuario;
    };

    if (loading) return <div className="p-8 text-center">Cargando reservas...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Calendar className="text-indigo-600" /> Reservas
            </h2>
            
            {/* --- MEJORA: MENSAJE DE LISTA VACÍA --- */}
            {reservas.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center flex flex-col items-center justify-center text-gray-500">
                    <AlertCircle size={48} className="mb-2 text-gray-300" />
                    <p className="text-lg font-medium">No hay reservas registradas</p>
                    <p className="text-sm">Las reservas aparecerán aquí cuando los usuarios soliciten equipos.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {reservas.map((reserva) => (
                        <div key={reserva.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-gray-800">{reserva.equipo_nombre}</span>
                                    <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                                        reserva.estado === 'PENDIENTE' ? 'bg-yellow-100 text-yellow-800' :
                                        reserva.estado === 'CONFIRMADA' ? 'bg-green-100 text-green-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {reserva.estado}
                                    </span>
                                </div>
                                <div className="text-sm text-gray-500 mt-1 flex gap-4">
                                    <span className="flex items-center gap-1"><UserIcon size={12}/> {reserva.usuario_nombre}</span>
                                    <span className="flex items-center gap-1"><Clock size={12}/> {new Date(reserva.fecha_inicio).toLocaleDateString()}</span>
                                </div>
                            </div>

                            {canDelete(reserva) && (
                                <button onClick={() => handleCancel(reserva.id)} className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors" title="Cancelar Reserva">
                                    <Trash2 size={20} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ReservasPage;
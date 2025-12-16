import React, { useEffect, useState } from 'react';
import { FileText, Plus, ThumbsUp, ThumbsDown } from 'lucide-react';
import { getRequerimientos, createRequerimiento } from '../services/api'; // Necesitas implementar updateRequerimiento en api.ts si quieres aprobar/rechazar
import { usePermissions } from '../hooks/usePermissions';
import type { Requerimiento } from '../types';

const RequerimientosPage: React.FC = () => {
    const { can } = usePermissions();
    const [reqs, setReqs] = useState<Requerimiento[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        const data = await getRequerimientos();
        setReqs(data);
        setLoading(false);
    };

    const handleCreate = async () => {
        const desc = prompt("Describe el equipo que necesitas:");
        if (desc) {
            try {
                await createRequerimiento({ descripcion: desc, prioridad: 'MEDIA', estado: 'PENDIENTE' });
                loadData();
            } catch (e) { alert('Error al solicitar'); }
        }
    };

    if (loading) return <div>Cargando...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <FileText className="text-emerald-600" /> Solicitudes de Compra
                </h2>
                {can('app.add_requerimiento') && (
                    <button onClick={handleCreate} className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <Plus size={18} /> Nueva Solicitud
                    </button>
                )}
            </div>

            <div className="grid gap-4">
                {reqs.map(r => (
                    <div key={r.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-bold text-gray-800">{r.descripcion}</p>
                                <p className="text-xs text-gray-500 mt-1">Solicitado por: {r.usuario_nombre} - {r.fecha_solicitud}</p>
                            </div>
                            <span className="text-xs font-bold px-2 py-1 bg-gray-100 rounded">{r.estado}</span>
                        </div>
                        
                        {/* Solo Admin puede ver botones de Aprobar (Mockup) */}
                        {r.estado === 'PENDIENTE' && can('app.change_requerimiento') && (
                            <div className="mt-4 flex gap-2 border-t pt-2">
                                <button className="text-xs flex items-center gap-1 text-green-600 hover:bg-green-50 px-2 py-1 rounded">
                                    <ThumbsUp size={14} /> Aprobar
                                </button>
                                <button className="text-xs flex items-center gap-1 text-red-600 hover:bg-red-50 px-2 py-1 rounded">
                                    <ThumbsDown size={14} /> Rechazar
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RequerimientosPage;
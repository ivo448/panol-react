export interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    rol: string; 
    rol_actual?: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface Equipo {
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
  
export interface Mantencion {
    id: number;
    equipo: number;
    equipo_nombre: string;
    fecha_programada: string;
    descripcion: string;
    estado: 'PENDIENTE' | 'EN_PROCESO' | 'REALIZADA' | 'CANCELADA';
    creado_en: string;
}

export interface Reserva {
    id: number;
    usuario: number;
    usuario_nombre: string;
    equipo: number;
    equipo_nombre: string;
    fecha_inicio: string;
    fecha_fin: string;
    estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA';
    creado_en: string;
}

export interface Requerimiento {
    id: number;
    usuario: number;
    usuario_nombre: string;
    descripcion: string;
    estado: 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADO' | 'RECHAZADO';
    fecha_solicitud: string;
}
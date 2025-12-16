// --- TIPOS DE AUTENTICACIÓN ---
export interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    permissions: string[]; 
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface LoginCredentials {
    username: string;
    password: string;
}

// --- MODELOS DE DATOS ---

export interface Categoria {
    id: number;
    nombre: string;
}

export interface Equipo {
    id: number;
    nombre: string;
    marca: string;
    modelo: string;
    estado: 'DISPONIBLE' | 'PRESTAMO' | 'MANTENCION' | 'BAJA';
    categoria: number;
    categoria_nombre?: string; // Campo de lectura
    observaciones?: string;
    imagen?: string;
}

export interface Reserva {
    id: number;
    usuario: number; // ID del usuario
    usuario_nombre?: string;
    equipo: number;  // ID del equipo
    equipo_nombre?: string;
    fecha_inicio: string;
    fecha_fin: string;
    estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA' | 'FINALIZADA';
}

export interface Mantencion {
    id: number;
    equipo: number;
    equipo_nombre?: string;
    fecha_programada: string;
    descripcion: string;
    estado: 'PENDIENTE' | 'EN_PROCESO' | 'FINALIZADA';
}

export interface Requerimiento {
    id: number;
    usuario: number;
    usuario_nombre?: string;
    descripcion: string;
    fecha_solicitud: string;
    prioridad: 'BAJA' | 'MEDIA' | 'ALTA';
    estado: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';
}
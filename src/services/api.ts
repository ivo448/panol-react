import axios from 'axios';
import type{ 
    AuthResponse, 
    Equipo, 
    Reserva, 
    Mantencion, 
    Requerimiento, 
    User,
    LoginCredentials,
    Categoria,
} from '../types';

// URL Base del Backend (Django)
// Si usas Aiven, cambia esto por tu URL de la nube
const API_URL = 'http://127.0.0.1:8000/api';
const AUTH_URL = 'http://127.0.0.1:8000/api-token-auth/';

const api = axios.create({
    baseURL: API_URL,
});

// Interceptor: Agrega el token a cada peticion automaticamente
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Token ${token}`;
    }
    return config;
});

// --- AUTENTICACION ---

export const loginUser = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    try {
        // 1. Obtener Token
        const { data: tokenData } = await axios.post(AUTH_URL, credentials);
        const token = tokenData.token;

        // 2. Obtener datos del usuario usando el Token recien creado
        const { data: userData } = await api.get<User>('/users/me/', {
            headers: { 'Authorization': `Token ${token}` }
        });

        return {
            token: token,
            user: userData
        };
    } catch (error) {
        console.error("Error en login:", error);
        throw error;
    }
};

// --- EQUIPOS ---

export const getEquipos = async (): Promise<Equipo[]> => {
    const response = await api.get('/equipos/');
    // VALIDACIÓN DE SEGURIDAD:
    // Si Django responde con paginación, la lista está dentro de 'results'.
    // Si responde directo, usamos 'response.data'.
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const getEquipo = async (id: number): Promise<Equipo> => {
    const response = await api.get(`/equipos/${id}/`);
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const createEquipo = async (data: Partial<Equipo>): Promise<Equipo> => {
    const response = await api.post('/equipos/', data);
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const updateEquipo = async (id: number, data: Partial<Equipo>): Promise<Equipo> => {
    const response = await api.patch(`/equipos/${id}/`, data); // patch actualiza parcial
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const deleteEquipo = async (id: number): Promise<void> => {
    await api.delete(`/equipos/${id}/`);
};

// --- CATEGORÍAS (NUEVO) ---
export const getCategorias = async (): Promise<Categoria[]> => {
    const response = await api.get('/categorias/');
    return response.data;
};


// --- RESERVAS ---

export const getReservas = async (): Promise<Reserva[]> => {
    const response = await api.get('/reservas/');
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const createReserva = async (data: Partial<Reserva>): Promise<Reserva> => {
    const response = await api.post('/reservas/', data);
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const updateReserva = async (id: number, data: Partial<Reserva>): Promise<Reserva> => {
    const response = await api.patch(`/reservas/${id}/`, data);
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const deleteReserva = async (id: number): Promise<void> => {
    await api.delete(`/reservas/${id}/`);
};

// --- MANTENCIONES ---

export const getMantenciones = async (): Promise<Mantencion[]> => {
    const response = await api.get('/mantenciones/');
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const createMantencion = async (data: Partial<Mantencion>): Promise<Mantencion> => {
    const response = await api.post('/mantenciones/', data);
    return response.data;
};

export const updateMantencion = async (id: number, data: any): Promise<Mantencion> => {
    const response = await api.patch(`/mantenciones/${id}/`, data);
    return response.data;
};

// --- REQUERIMIENTOS ---

export const getRequerimientos = async (): Promise<Requerimiento[]> => {
    const response = await api.get('/requerimientos/');
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const createRequerimiento = async (data: Partial<Requerimiento>): Promise<Requerimiento> => {
    const response = await api.post('/requerimientos/', data);
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

// --- USUARIOS ---

export const getUsers = async (): Promise<User[]> => {
    const response = await api.get('/users/');
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};
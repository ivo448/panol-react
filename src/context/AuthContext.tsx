import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { loginUser as loginService } from '../services/api'; // Renombramos para evitar colision
import type { LoginCredentials, User } from '../types';
import axios from 'axios';

// 1. Definimos qué datos y funciones tendrá nuestro contexto
interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [loading, setLoading] = useState<boolean>(true); // Estado inicial: Cargando

    // Efecto para verificar sesión al cargar la página
    useEffect(() => {
        const initAuth = async () => {
            const storedToken = localStorage.getItem('token');
            if (storedToken) {
                try {
                    // Si tienes el endpoint /users/me/ configurado y funcionando:
                    const response = await axios.get('http://127.0.0.1:8000/api/users/me/', {
                        headers: { Authorization: `Token ${storedToken}` }
                    });
                    setUser(response.data);
                    setToken(storedToken);
                } catch (error) {
                    console.error("Token inválido o expirado");
                    logout();
                }
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    const login = async (credentials: LoginCredentials) => {
        const data = await loginService(credentials);
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('token', data.token);
        // localStorage.setItem('user', JSON.stringify(data.user));
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        // localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            token, 
            isAuthenticated: !!token, 
            loading, // <--- Pasamos el valor
            login, 
            logout 
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
};
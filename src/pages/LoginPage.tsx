import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, User, LogIn, AlertCircle } from 'lucide-react';

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            // Aquí llamamos a login pasando un Objeto, no dos variables sueltas
            await login({ username, password });
            
            // Si funciona, redirigimos al Dashboard
            navigate('/');
        } catch (err) {
            console.error(err);
            setError('Credenciales incorrectas o error de conexión.');
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
                
                {/* Header del Login */}
                <div className="bg-blue-600 p-8 text-center">
                    <div className="w-16 h-16 bg-white rounded-xl mx-auto flex items-center justify-center mb-4 shadow-lg">
                        <User className="text-blue-600" size={32} />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Bienvenido</h1>
                    <p className="text-blue-100 mt-2">Sistema de Pañol INACAP</p>
                </div>

                {/* Formulario */}
                <div className="p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* Mensaje de Error */}
                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-center gap-3 text-red-700 rounded">
                                <AlertCircle size={20} />
                                <span className="text-sm font-medium">{error}</span>
                            </div>
                        )}

                        {/* Input Usuario */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 block">Usuario</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="text-gray-400" size={18} />
                                </div>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    placeholder="Ej: j.perez"
                                    required
                                />
                            </div>
                        </div>

                        {/* Input Contraseña */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 block">Contraseña</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="text-gray-400" size={18} />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        {/* Botón Submit */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg text-white font-medium shadow-sm 
                            ${isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'} 
                            transition-colors`}
                        >
                            {isSubmitting ? 'Ingresando...' : (
                                <>
                                    <LogIn size={20} /> Iniciar Sesión
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center text-sm text-gray-500">
                        ¿Olvidaste tu contraseña? Contacta al administrador.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
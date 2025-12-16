import { useAuth } from '../context/AuthContext';

export const usePermissions = () => {
    const { user } = useAuth();

    const can = (permissionCode: string): boolean => {
        if (!user || !user.permissions) return false;

        // Retorna true si el usuario tiene un permiso específico
        if (user.permissions.includes(permissionCode)) return true;
        
        return false;
    };

     // Verifica si el usuario tiene AL MENOS UNO de los permisos listados
    const canAny = (permissionsList: string[]): boolean => {
        if (!user || !user.permissions) return false;
        return permissionsList.some(perm => user.permissions.includes(perm));
    };

    return { 
        user, 
        can, 
        canAny 
    };
};
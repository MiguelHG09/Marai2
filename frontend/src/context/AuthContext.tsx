// ============================================================
// MARAI — Contexto de Autenticación
// ============================================================
import React, { createContext, useContext, useState, ReactNode } from 'react';

/**
 * Representa los datos de un usuario autenticado en MARAI.
 */
interface User {
  /** Identificador unico del usuario */
  id: string;
  /** Nombre del usuario */
  nombre: string;
  /** Apellido del usuario */
  apellido: string;
  /** Direccion de correo electronico */
  email: string;
  /** Tipo de plan de suscripcion */
  plan: 'gratuito' | 'plus';
  /** Nivel de vibrancia (bienestar general) del 0 al 100 */
  vibrancia: number;
  /** Estado de salud/animo actual de la mascota del usuario */
  estado: 'optimo' | 'alerta' | 'estres' | 'critico';
}

/**
 * Propiedades y metodos provistos por el contexto de autenticacion.
 */
interface AuthContextType {
  /** Datos del usuario logueado actualmente (null si no esta autenticado) */
  user: User | null;
  /** Indica si hay un usuario autenticado activo */
  isAuthenticated: boolean;
  /** Indica si se esta cargando alguna operacion de auth */
  isLoading: boolean;
  /** Metodo para iniciar sesion con correo y contrasenia */
  login: (email: string, password: string) => Promise<void>;
  /** Metodo para cerrar la sesion actual */
  logout: () => void;
  /** Metodo para registrar un nuevo usuario */
  register: (data: RegisterData) => Promise<void>;
  /** Metodo para actualizar la vibrancia y el estado de la mascota de forma reactiva */
  updateVibrancia: (vibrancia: number, estado: 'optimo' | 'alerta' | 'estres' | 'critico') => void;
}

interface RegisterData {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  fechaNacimiento: string;
}

// Mock de usuario para desarrollo
const MOCK_USER: User = {
  id: '1',
  nombre: 'Usuario',
  apellido: 'Demo',
  email: 'demo@marai.app',
  plan: 'gratuito',
  vibrancia: 87,
  estado: 'optimo',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Proveedor de contexto de autenticacion (AuthProvider).
 * Envuelve la aplicacion raiz para proveer acceso global al estado del usuario y metodos de login/registro.
 */
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(MOCK_USER); // Empezar con el mock activo para testear directamente
  const [isLoading, setIsLoading] = useState(false);

  // TODO: Conectar con backend Node.js
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // Simulación de delay de red
      await new Promise<void>((resolve) => setTimeout(resolve, 1000));
      // Mock: cualquier credencial válida inicia sesión
      if (email && password) {
        setUser(MOCK_USER);
      } else {
        throw new Error('Credenciales inválidas');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // TODO: Conectar con backend Node.js
  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 1200));
      setUser({
        ...MOCK_USER,
        nombre: data.nombre,
        apellido: data.apellido,
        email: data.email,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  const updateVibrancia = (vibrancia: number, estado: 'optimo' | 'alerta' | 'estres' | 'critico') => {
    if (user) {
      setUser((prev) => prev ? { ...prev, vibrancia, estado } : null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        register,
        updateVibrancia,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook personalizado para consumir el contexto de autenticacion de MARAI de manera simplificada.
 * @returns El contexto de autenticacion con el usuario, estado de carga y metodos.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

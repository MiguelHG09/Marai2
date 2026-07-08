// ============================================================
// MARAI — Contexto de Autenticación
// ============================================================
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  plan: 'gratuito' | 'plus';
  vibrancia: number;
  estado: 'optimo' | 'alerta' | 'estres' | 'critico';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (data: RegisterData) => Promise<void>;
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

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

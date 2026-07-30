import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { vibrancyService } from '../services/vibrancyService';
import { healthService } from '../services/healthService';
import { Alert } from 'react-native';

interface User {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  plan: 'gratuito' | 'plus';
  role_id: number;
  vibrancia: number;
  estado: 'optimo' | 'alerta' | 'estres' | 'critico';
}

interface RegisterData {
  nombre: string;
  apellido: string;
  email: string;
  password?: string;
  fechaNacimiento: string;
  genero?: string;
  region?: string;
  enfermedades: string[];
  discapacidades: string[];
  medicamentos: string[];
  habitos: {
    alimentacion: number;
    actividadFisica: number;
    entornoLaboral: number;
    academico: number;
    estres: number;
  };
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  logout: () => void;
  updateVibrancia: (vibrancia: number, estado: 'optimo' | 'alerta' | 'estres' | 'critico') => Promise<void>;
  upgradePlan: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserData = async (sessionUser: any) => {
    try {
      const [profileRes, vibrancyRes, settingsRes] = await Promise.all([
        profileService.fetchProfile(sessionUser.id).catch(() => ({ data: null })),
        vibrancyService.fetchLatestVibrancy(sessionUser.id).catch(() => ({ data: null })),
        authService.getUserSettings(sessionUser.id).catch(() => null)
      ]);

      const profile = profileRes.data;
      const vibrancyData = vibrancyRes.data;
      
      const vibrancia = vibrancyData?.vibrancy_score || 87; // fallback if no logs yet
      const estado = vibrancyService.getEstadoFromScore(vibrancia);
      
      const plan = settingsRes?.plan_type || 'gratuito';
      const role_id = settingsRes?.role_id || 1;

      // Smart Redirect (HU 1.2)
      if (role_id > 1) {
        await authService.signOut();
        setUser(null);
        Alert.alert(
          "Acceso denegado",
          "Tu cuenta tiene perfil administrativo. Por favor, inicia sesión a través del Portal Web."
        );
        return;
      }

      setUser({
        id: sessionUser.id,
        nombre: profile?.first_name || '',
        apellido: profile?.last_name || '',
        email: sessionUser.email,
        plan: plan as 'gratuito' | 'plus',
        role_id,
        vibrancia,
        estado,
      });
    } catch (e) {
      console.error('Error fetching user data on auth change:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    authService.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchUserData(session.user);
      } else {
        setIsLoading(false);
      }
    });

    const { data: authListener } = authService.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await fetchUserData(session.user);
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      const { error } = await authService.signIn(email, password);
      if (error) throw error;
    } finally {
      // setIsLoading(false) is handled in the listener
    }
  };

  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      await authService.signUp({
        email: data.email,
        password: data.password,
        firstName: data.nombre,
        lastName: data.apellido,
        dateOfBirth: data.fechaNacimiento,
        gender: data.genero || 'Prefiero no decirlo',
        region: data.region,
        enfermedades: data.enfermedades,
        discapacidades: data.discapacidades,
        medicamentos: data.medicamentos,
        habitos: data.habitos
      });
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    setIsLoading(true);
    await authService.signOut();
  };

  const updateVibrancia = async (vibrancia: number, estado: 'optimo' | 'alerta' | 'estres' | 'critico') => {
    if (user) {
      try {
        // Map 0-100 to 1-5 scale for DB
        const moodScore = Math.max(1, Math.min(5, Math.round(vibrancia / 20)));
        const { error } = await healthService.logMoodEntry(user.id, moodScore);
        if (error) throw error;
        
        // Only update local state if DB insert succeeds
        setUser((prev) => prev ? { ...prev, vibrancia, estado } : null);
      } catch (error) {
        console.error("Error logging mood:", error);
        throw error; // Re-throw to allow component to show alert
      }
    }
  };

  const upgradePlan = async () => {
    if (user) {
      await authService.upgradeToPlus(user.id);
      setUser((prev) => prev ? { ...prev, plan: 'plus' } : null);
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
        upgradePlan,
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

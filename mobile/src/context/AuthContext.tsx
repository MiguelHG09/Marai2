import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { vibrancyService } from '../services/vibrancyService';
import { healthService } from '../services/healthService';
import { supabase } from '../supabase';
import { Alert, Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../constants/colors';
import { Theme } from '../constants/theme';

export let pauseAuthListener = false;
export const setPauseAuthListener = (val: boolean) => { pauseAuthListener = val; };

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
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateVibrancia: (vibrancia: number, estado: 'optimo' | 'alerta' | 'estres' | 'critico') => Promise<void>;
  upgradePlan: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMfaPending, setIsMfaPending] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [tempSessionUser, setTempSessionUser] = useState<any>(null);

  // Carga el perfil, la vibrancia y el rol del usuario tras autenticarse.
  // Aquí también vive el bloqueo inverso al del portal web: si la cuenta es de negocio (role_id > 1),
  // se cierra la sesión en el móvil y se le pide iniciar sesión desde el portal web en su lugar.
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

      // Cuentas de negocio/admin no pueden usar la app móvil: se cierra sesión y se redirige al portal web.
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
      if (pauseAuthListener) return;
      if (session?.user) {
        // MFA Verification Check
        const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aal && aal.nextLevel === 'aal2' && aal.currentLevel === 'aal1') {
          // Check if trusted device for 30 days
          const lastVerifiedStr = await AsyncStorage.getItem(`mfa_verified_${session.user.id}`);
          if (lastVerifiedStr) {
             const lastVerified = parseInt(lastVerifiedStr);
             const thirtyDays = 30 * 24 * 60 * 60 * 1000;
             if (Date.now() - lastVerified < thirtyDays) {
                await fetchUserData(session.user);
                return;
             }
          }
          // Request MFA code
          setTempSessionUser(session.user);
          setIsMfaPending(true);
          setIsLoading(false);
          return;
        }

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
      // Si tiene éxito, el listener onAuthStateChange manejará el setIsLoading(false)
    } catch (error) {
      setIsLoading(false);
      throw error;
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

  const handleVerifyMfa = async () => {
    setIsLoading(true);
    try {
      const factors = await supabase.auth.mfa.listFactors();
      if (factors.data && factors.data.totp.length > 0) {
        const factorId = factors.data.totp[0].id;
        const challenge = await supabase.auth.mfa.challenge({ factorId });
        if (challenge.data) {
          const verify = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.data.id, code: mfaCode });
          if (!verify.error) {
             await AsyncStorage.setItem(`mfa_verified_${tempSessionUser.id}`, Date.now().toString());
             setIsMfaPending(false);
             setMfaCode('');
             await fetchUserData(tempSessionUser);
             return;
          }
        }
      }
      Alert.alert('Error', 'Código incorrecto o expirado.');
    } catch (e) {
      Alert.alert('Error', 'Ocurrió un problema verificando tu código.');
    } finally {
      setIsLoading(false);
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
      {isMfaPending && (
        <Modal visible={true} transparent animationType="fade">
          <View style={styles.mfaOverlay}>
            <View style={styles.mfaContent}>
              <Text style={styles.mfaTitle}>Verificación de 2 Pasos</Text>
              <Text style={styles.mfaSub}>Ingresa el código de 6 dígitos de tu app Autenticadora.</Text>
              <TextInput
                style={styles.mfaInput}
                placeholder="000000"
                keyboardType="number-pad"
                maxLength={6}
                value={mfaCode}
                onChangeText={setMfaCode}
              />
              <TouchableOpacity style={styles.mfaBtn} onPress={handleVerifyMfa}>
                <Text style={styles.mfaBtnText}>{isLoading ? 'Verificando...' : 'Confirmar código'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setIsMfaPending(false); logout(); }} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancelar inicio de sesión</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </AuthContext.Provider>
  );
};

const styles = StyleSheet.create({
  mfaOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  mfaContent: { backgroundColor: Colors.surface, padding: 24, borderRadius: Theme.radius.xl, alignItems: 'center' },
  mfaTitle: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.lg, color: Colors.textPrimary, marginBottom: 8 },
  mfaSub: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textSecondary, textAlign: 'center', marginBottom: 20 },
  mfaInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 12, width: '100%', textAlign: 'center', fontSize: 24, marginBottom: 20, backgroundColor: Colors.surfaceElevated, letterSpacing: 5 },
  mfaBtn: { backgroundColor: Colors.primary, paddingVertical: 12, borderRadius: 8, width: '100%', alignItems: 'center' },
  mfaBtnText: { color: Colors.white, fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.base },
  cancelBtn: { marginTop: 15 },
  cancelText: { color: Colors.textMuted, fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm }
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

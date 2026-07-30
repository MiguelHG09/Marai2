// ============================================================
// AuthNavigator — Navegación del flujo de autenticación
// ============================================================
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/auth/SplashScreen';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import OnboardingPersonalScreen from '../screens/auth/onboarding/OnboardingPersonalScreen';
import OnboardingHealthScreen from '../screens/auth/onboarding/OnboardingHealthScreen';
import OnboardingHabitsScreen from '../screens/auth/onboarding/OnboardingHabitsScreen';
import OnboardingConnectionsScreen from '../screens/auth/onboarding/OnboardingConnectionsScreen';

/**
 * Lista de parametros y pantallas permitidas en el stack de autenticacion.
 */
export type AuthStackParamList = {
  /** Pantalla de carga inicial */
  Splash: undefined;
  /** Pantalla de bienvenida (bienvenida, login o registro) */
  Welcome: undefined;
  /** Pantalla para iniciar sesion */
  Login: undefined;
  /** Pantalla para recuperar la contrasenia olvidada */
  ForgotPassword: undefined;
  /** Pantalla 1 del Onboarding: Datos personales */
  OnboardingPersonal: undefined;
  /** Pantalla 2 del Onboarding: Datos de salud y habitos */
  OnboardingHealth: {
    nombre: string;
    apellido: string;
    email: string;
    fechaNacimiento: string;
    password?: string;
    genero: string;
    region?: string;
  };
  /** Pantalla 2.5 del Onboarding: Test de Inicialización IA (Hábitos) */
  OnboardingHabits: {
    nombre: string;
    apellido: string;
    email: string;
    fechaNacimiento: string;
    password?: string;
    genero: string;
    region?: string;
    enfermedades: string[];
    discapacidades: string[];
    medicamentos: string[];
  };
  /** Pantalla 3 del Onboarding: Datos de conexiones de salud externas */
  OnboardingConnections: {
    nombre: string;
    apellido: string;
    email: string;
    fechaNacimiento: string;
    password?: string;
    genero: string;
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
  };
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

/**
 * Navegador del flujo de autenticacion y onboarding.
 * Gestiona el acceso de usuarios no registrados o no logueados a traves de una transicion
 * suave de pantallas para que puedan completar su registro o iniciar sesion.
 */
export default function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{ headerShown: false, animation: 'fade' }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="OnboardingPersonal" component={OnboardingPersonalScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="OnboardingHealth" component={OnboardingHealthScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="OnboardingHabits" component={OnboardingHabitsScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="OnboardingConnections" component={OnboardingConnectionsScreen} options={{ animation: 'slide_from_right' }} />
    </Stack.Navigator>
  );
}

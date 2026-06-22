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
import OnboardingConnectionsScreen from '../screens/auth/onboarding/OnboardingConnectionsScreen';

export type AuthStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Login: undefined;
  ForgotPassword: undefined;
  OnboardingPersonal: undefined;
  OnboardingHealth: {
    nombre: string;
    apellido: string;
    email: string;
    fechaNacimiento: string;
    password?: string;
  };
  OnboardingConnections: {
    nombre: string;
    apellido: string;
    email: string;
    fechaNacimiento: string;
    password?: string;
    medications: string[];
    routines: string[];
  };
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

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
      <Stack.Screen name="OnboardingConnections" component={OnboardingConnectionsScreen} options={{ animation: 'slide_from_right' }} />
    </Stack.Navigator>
  );
}

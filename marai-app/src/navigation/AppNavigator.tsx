// ============================================================
// AppNavigator — Raíz de navegación de MARAI
// ============================================================
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';

/**
 * Componente principal de navegacion de la aplicacion MARAI (Raiz).
 * Observa el estado de autenticacion del usuario y decide si renderiza
 * el flujo de autenticacion (AuthNavigator) o la aplicacion principal (MainTabNavigator).
 */
export default function AppNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

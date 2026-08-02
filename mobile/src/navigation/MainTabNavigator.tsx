// ============================================================
// MainTabNavigator — Navegación con bottom tabs + pantallas de perfil
// ============================================================
import React, { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Tab screens
import HomeScreen from '../screens/main/HomeScreen';
import HistorialScreen from '../screens/main/HistorialScreen';
import AfiliadosScreen from '../screens/main/AfiliadosScreen';
import PerfilScreen from '../screens/main/PerfilScreen';

// Profile screens
import EditarPerfilScreen from '../screens/profile/EditarPerfilScreen';
import MisConexionesScreen from '../screens/profile/MisConexionesScreen';
import ConfigNotificacionesScreen from '../screens/profile/ConfigNotificacionesScreen';
import SeguridadScreen from '../screens/profile/SeguridadScreen';
import MaraiPlusScreen from '../screens/profile/MaraiPlusScreen';
import PartnerServiciosScreen from '../screens/main/PartnerServiciosScreen';
import UsarServicioScreen from '../screens/main/UsarServicioScreen';

import { BottomTabBar } from '../components/navigation/BottomTabBar';
import { Colors } from '../constants/colors';

/**
 * Lista de parametros y pantallas en la navegacion principal despues del Login.
 */
export type MainStackParamList = {
  /** Pantalla de inicio que hospeda la vista principal con pestañas */
  Home: undefined;
  /** Pantalla de historial de registros */
  Historial: undefined;
  /** Pantalla de mapa de afiliados y profesionales */
  Afiliados: undefined;
  /** Pantalla de perfil del usuario */
  Perfil: undefined;
  /** Sub-pantalla para editar los datos de perfil */
  EditarPerfil: undefined;
  /** Sub-pantalla para ver y editar conexiones de salud */
  MisConexiones: undefined;
  /** Sub-pantalla para configurar notificaciones */
  ConfigNotificaciones: undefined;
  /** Sub-pantalla de seguridad y cambio de contrasenia */
  Seguridad: undefined;
  /** Sub-pantalla de suscripcion Marai Plus */
  MaraiPlus: undefined;
  /** Sub-pantalla con los servicios activos de un partner */
  PartnerServicios: { partnerId: string; partnerName: string };
  /** Sub-pantalla para generar y mostrar el QR de un servicio */
  UsarServicio: { servicioId: number; servicioNombre: string };
};

const Stack = createNativeStackNavigator<MainStackParamList>();

// Screens que tienen el tab bar visible
const TAB_SCREENS = ['Home', 'Historial', 'Afiliados', 'Perfil'];

// Pantalla contenedora con bottom tab
function TabContainer({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (t: string) => void }) {
  const navigation = { navigate: setActiveTab } as any;

  return (
    <View style={styles.tabContainer}>
      <View style={styles.screenArea}>
        {activeTab === 'Home' && <HomeScreen onNavigateProfile={() => setActiveTab('Perfil')} />}
        {activeTab === 'Historial' && <HistorialScreen />}
        {activeTab === 'Afiliados' && <AfiliadosScreen />}
        {activeTab === 'Perfil' && <PerfilScreen navigation={{ navigate: setActiveTab } as any} />}
      </View>
      <BottomTabBar activeTab={activeTab} onTabPress={setActiveTab} />
    </View>
  );
}

/**
 * Navegador de la aplicacion principal (usuario autenticado).
 * Define el stack que permite navegar entre las pantallas principales del bottom tab
 * y las pantallas secundarias de configuracion del perfil.
 */
export default function MainTabNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Home" component={TabHostScreen} />
      <Stack.Screen name="EditarPerfil" component={EditarPerfilScreen} />
      <Stack.Screen name="MisConexiones" component={MisConexionesScreen} />
      <Stack.Screen name="ConfigNotificaciones" component={ConfigNotificacionesScreen} />
      <Stack.Screen name="Seguridad" component={SeguridadScreen} />
      <Stack.Screen name="MaraiPlus" component={MaraiPlusScreen} />
      <Stack.Screen name="PartnerServicios" component={PartnerServiciosScreen} />
      <Stack.Screen name="UsarServicio" component={UsarServicioScreen} />
    </Stack.Navigator>
  );
}

// Pantalla host que renderiza los tabs
function TabHostScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState('Home');

  const handleTabPress = (tab: string) => {
    if (TAB_SCREENS.includes(tab)) {
      setActiveTab(tab);
    } else {
      navigation.navigate(tab);
    }
  };

  // El PerfilScreen y AfiliadosScreen necesitan poder navegar a las sub-pantallas del stack
  const perfilNavigation = {
    navigate: (screen: string, params?: object) => {
      if (TAB_SCREENS.includes(screen)) {
        setActiveTab(screen);
      } else {
        navigation.navigate(screen, params);
      }
    },
    goBack: () => navigation.goBack(),
  };

  return (
    <View style={styles.tabContainer}>
      <View style={styles.screenArea}>
        {activeTab === 'Home' && <HomeScreen onNavigateProfile={() => handleTabPress('Perfil')} />}
        {activeTab === 'Historial' && <HistorialScreen />}
        {activeTab === 'Afiliados' && <AfiliadosScreen navigation={perfilNavigation} />}
        {activeTab === 'Perfil' && <PerfilScreen navigation={perfilNavigation} />}
      </View>
      <BottomTabBar activeTab={activeTab} onTabPress={handleTabPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  screenArea: {
    flex: 1,
  },
});

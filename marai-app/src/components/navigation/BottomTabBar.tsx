// ============================================================
// BottomTabBar — Barra de navegación inferior personalizada de MARAI
// ============================================================
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

interface TabItem {
  key: string;
  label: string;
  icon: string;
  iconActive: string;
}

const TABS: TabItem[] = [
  { key: 'Home', label: 'Inicio', icon: 'home-outline', iconActive: 'home' },
  { key: 'Historial', label: 'Historial', icon: 'stats-chart-outline', iconActive: 'stats-chart' },
  { key: 'Afiliados', label: 'Afiliados', icon: 'map-outline', iconActive: 'map' },
  { key: 'Perfil', label: 'Perfil', icon: 'person-outline', iconActive: 'person' },
];

/**
 * Propiedades para el componente BottomTabBar.
 */
interface BottomTabBarProps {
  /** Nombre de la pestaña activa en la navegacion inferior */
  activeTab: string;
  /** Funcion que se ejecuta al presionar una pestaña, recibe la clave de la pestaña */
  onTabPress: (key: string) => void;
}

/**
 * Barra de navegacion inferior personalizada para MARAI.
 * Renderiza los accesos directos a las pantallas principales (Inicio, Historial, Afiliados, Perfil)
 * y ajusta de forma dinamica sus colores de fondo y acentos activos segun el estado de salud de la mascota.
 */
export const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onTabPress }) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const estado = user?.estado || 'optimo';

  // Configuración de colores dinámica según el estado del capibara
  const tabColorConfig = {
    optimo: {
      activeColor: '#1D9E75',
      bgColor: '#E7F3EB',
    },
    alerta: {
      activeColor: '#D97706',
      bgColor: '#FEF3C7',
    },
    estres: {
      activeColor: '#EA580C',
      bgColor: '#FFEDD5',
    },
    critico: {
      activeColor: '#E24B4A',
      bgColor: '#FEE2E2',
    },
  }[estado] || {
    activeColor: '#1D9E75',
    bgColor: '#E7F3EB',
  };

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, Theme.spacing.sm) }]}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onTabPress(tab.key)}
            activeOpacity={0.7}
          >
            <View style={[
              styles.iconContainer,
              isActive && { backgroundColor: tabColorConfig.bgColor }
            ]}>
              <Ionicons
                name={(isActive ? tab.iconActive : tab.icon) as any}
                size={22}
                color={isActive ? tabColorConfig.activeColor : Colors.textMuted}
              />
            </View>
            <Text style={[
              styles.label,
              isActive && { color: tabColorConfig.activeColor }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.sm,
    ...Theme.shadow.md,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Theme.spacing.xs,
  },
  iconContainer: {
    width: 44,
    height: 36,
    borderRadius: Theme.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  iconContainerActive: {
    backgroundColor: Colors.primaryPastel,
  },
  label: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  labelActive: {
    color: Colors.primaryDark,
  },
});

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

interface BottomTabBarProps {
  activeTab: string;
  onTabPress: (key: string) => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onTabPress }) => {
  const insets = useSafeAreaInsets();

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
            <View style={[styles.iconContainer, isActive && styles.iconContainerActive]}>
              <Ionicons
                name={(isActive ? tab.iconActive : tab.icon) as any}
                size={22}
                color={isActive ? Colors.primaryDark : Colors.textMuted}
              />
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]}>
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

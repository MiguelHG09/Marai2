// ============================================================
// MaraiCard — Contenedor tipo card de MARAI
// ============================================================
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

interface MaraiCardProps {
  children?: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'primary' | 'plus' | 'warning' | 'success' | 'flat' | 'mascot';
  gradientColors?: readonly [string, string, ...string[]];
  padding?: number;
  key?: React.Key;
}

export const MaraiCard: React.FC<MaraiCardProps> = ({
  children,
  style,
  variant = 'default',
  gradientColors,
  padding = Theme.spacing.md,
}) => {
  // Si es variante mascot (o se pasan colores de gradiente), usa LinearGradient
  if (variant === 'mascot' || gradientColors) {
    // Gradiente exacto de Figma: #1D9E75 → #7FC9B1 → #E0F5ED
    const colors = gradientColors ?? (['#1D9E75', '#7FC9B1', '#E0F5ED'] as readonly [string, string, ...string[]]);
    return (
      <LinearGradient
        colors={colors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.card, Theme.shadow.md as ViewStyle, { padding }, style]}
      >
        {children}
      </LinearGradient>
    );
  }

  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: Colors.primaryPastel,
          borderColor: Colors.primaryLight,
          borderWidth: 1,
        };
      case 'plus':
        return {
          backgroundColor: Colors.plusLight,
          borderColor: Colors.plusPastel,
          borderWidth: 1,
        };
      case 'warning':
        return {
          backgroundColor: Colors.warningLight,
          borderColor: Colors.warning,
          borderWidth: 1,
        };
      case 'success':
        return {
          backgroundColor: Colors.successLight,
          borderColor: Colors.success,
          borderWidth: 1,
        };
      case 'flat':
        return {
          backgroundColor: Colors.surfaceElevated,
          borderColor: Colors.border,
          borderWidth: 1,
          ...Theme.shadow.sm,
        };
      default:
        return {
          backgroundColor: Colors.surface,
          ...Theme.shadow.md,
        };
    }
  };

  return (
    <View style={[styles.card, getVariantStyle(), { padding }, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Theme.radius.lg,
    overflow: 'hidden',
  },
});

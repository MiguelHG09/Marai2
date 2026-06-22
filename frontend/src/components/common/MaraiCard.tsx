// ============================================================
// MaraiCard — Contenedor tipo card de MARAI
// ============================================================
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

interface MaraiCardProps {
  children?: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'primary' | 'plus' | 'warning' | 'success' | 'flat';
  padding?: number;
  key?: React.Key;
}

export const MaraiCard: React.FC<MaraiCardProps> = ({
  children,
  style,
  variant = 'default',
  padding = Theme.spacing.md,
}) => {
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

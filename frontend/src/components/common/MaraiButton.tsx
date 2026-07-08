// ============================================================
// MaraiButton — Botón reutilizable de MARAI
// ============================================================
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

import { useAuth } from '../../context/AuthContext';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'plus';

/**
 * Propiedades para el componente MaraiButton.
 */
interface MaraiButtonProps {
  /** Texto que se mostrara dentro del boton */
  title: string;
  /** Funcion que se ejecuta al presionar el boton */
  onPress: () => void;
  /** Estilo visual del boton: primary (por defecto), secondary, outline, danger, ghost o plus */
  variant?: ButtonVariant;
  /** Indica si el boton esta en estado de carga (muestra un spinner) */
  loading?: boolean;
  /** Deshabilita el boton e impide las interacciones */
  disabled?: boolean;
  /** Estilos adicionales para el contenedor del boton */
  style?: ViewStyle;
  /** Estilos adicionales para el texto del boton */
  textStyle?: TextStyle;
  /** Icono opcional que se renderiza a la izquierda del texto */
  leftIcon?: React.ReactNode;
  /** Icono opcional que se renderiza a la derecha del texto */
  rightIcon?: React.ReactNode;
  /** Si es true, el boton ocupara todo el ancho disponible. Por defecto es true. */
  fullWidth?: boolean;
}

/**
 * Componente de boton reutilizable y personalizado de la aplicacion MARAI.
 * Adapta sus colores de forma dinamica segun el estado de salud de la mascota del usuario
 * (optimo, alerta, estres, critico) cuando se usa la variante primary.
 */
export const MaraiButton: React.FC<MaraiButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  leftIcon,
  rightIcon,
  fullWidth = true,
}) => {
  const isDisabled = disabled || loading;
  const { user } = useAuth();
  const estado = user?.estado || 'optimo';

  // Configuración de colores del botón según el estado de la mascota
  const buttonColorConfig = {
    optimo: {
      gradient: ['#5DCAA5', '#1D9E75'] as const,
      textColor: Colors.white,
    },
    alerta: {
      gradient: ['#EF9F27', '#D97706'] as const,
      textColor: Colors.white,
    },
    estres: {
      gradient: ['#F0997B', '#EA580C'] as const,
      textColor: Colors.white,
    },
    critico: {
      gradient: ['#E24B4A', '#C23534'] as const, // Frambuesa suave
      textColor: Colors.white,
    },
  }[estado] || {
    gradient: ['#5DCAA5', '#1D9E75'] as const,
    textColor: Colors.white,
  };

  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      height: Theme.buttonHeight,
      borderRadius: Theme.radius.full,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      paddingHorizontal: Theme.spacing.xl,
      opacity: isDisabled ? 0.6 : 1,
      ...(fullWidth && { alignSelf: 'stretch' }),
    };

    switch (variant) {
      case 'secondary':
        return { ...base, backgroundColor: Colors.primaryLight };
      case 'outline':
        return {
          ...base,
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: Colors.primary,
        };
      case 'danger':
        return { ...base, backgroundColor: Colors.danger };
      case 'ghost':
        return { ...base, backgroundColor: 'transparent' };
      case 'plus':
        return { ...base, backgroundColor: Colors.plus };
      default:
        return base; // primary usa gradient, se maneja abajo
    }
  };

  const getTextStyle = (): TextStyle => {
    const base: TextStyle = {
      fontFamily: Theme.fonts.bold,
      fontSize: Theme.fontSize.base,
      letterSpacing: 0.3,
    };

    switch (variant) {
      case 'outline':
        return { ...base, color: Colors.primary };
      case 'ghost':
        return { ...base, color: Colors.primary };
      case 'secondary':
        return { ...base, color: Colors.primaryDark };
      default:
        return { ...base, color: buttonColorConfig.textColor };
    }
  };

  const content = (
    <View style={styles.innerContent}>
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'ghost' ? Colors.primary : Colors.white} size="small" />
      ) : (
        <>
          {leftIcon && <View style={styles.iconLeft}>{leftIcon}</View>}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          {rightIcon && <View style={styles.iconRight}>{rightIcon}</View>}
        </>
      )}
    </View>
  );

  if (variant === 'primary' || variant === 'secondary') {
    const gradientColors = variant === 'primary'
      ? buttonColorConfig.gradient
      : ['#E7F3EB', '#BFECE0'] as const; // Light teal gradient for secondary button

    // Extraer paddingHorizontal de style si existe para pasarlo al gradiente
    const customPadding = style && ('paddingHorizontal' in style) 
      ? { paddingHorizontal: style.paddingHorizontal } 
      : {};

    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.85}
        style={[{ borderRadius: Theme.radius.full, overflow: 'hidden', ...(fullWidth && { alignSelf: 'stretch' }), opacity: isDisabled ? 0.6 : 1 }, style]}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.gradientButton, customPadding]}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[getContainerStyle(), style]}
    >
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gradientButton: {
    height: Theme.buttonHeight,
    borderRadius: Theme.radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.md, // Reducido a md (16px) por defecto para evitar desbordes
  },
  innerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Theme.spacing.xs, // Reducido gap de sm a xs
  },
  iconLeft: {
    marginRight: Theme.spacing.xs,
  },
  iconRight: {
    marginLeft: Theme.spacing.xs,
  },
});

// ============================================================
// MaraiInput — Campo de entrada de MARAI
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

/**
 * Propiedades para el componente MaraiInput.
 * Hereda de TextInputProps de React Native.
 */
interface MaraiInputProps extends TextInputProps {
  /** Etiqueta descriptiva que se muestra sobre el campo de texto */
  label: string;
  /** Mensaje de error opcional. Si se proporciona, el borde se pintara de color de error y se mostrara este texto abajo. */
  error?: string;
  /** Icono opcional a renderizar en la parte derecha del input */
  rightIcon?: React.ReactNode;
  /** Icono opcional a renderizar en la parte izquierda del input */
  leftIcon?: React.ReactNode;
  /** Define si el campo corresponde a una contrasenia (agrega la funcionalidad de ocultar/mostrar texto) */
  isPassword?: boolean;
  /** Estilos adicionales para el contenedor principal */
  containerStyle?: ViewStyle;
  /** Estilos adicionales para el envoltorio del TextInput */
  inputStyle?: ViewStyle;
  /** Color personalizado del borde cuando el input esta enfocado */
  focusedBorderColor?: string;
}

/**
 * Componente de entrada de texto reutilizable y personalizado de la aplicacion MARAI.
 * Maneja el estado de enfoque (focus), errores y visibilidad de contrasenias de forma integrada.
 */
export const MaraiInput: React.FC<MaraiInputProps> = ({
  label,
  error,
  rightIcon,
  leftIcon,
  isPassword = false,
  containerStyle,
  inputStyle,
  focusedBorderColor,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrapper,
          inputStyle,
          isFocused && { borderColor: focusedBorderColor ?? Colors.primary, borderWidth: 2 },
          error ? styles.inputWrapperError : null,
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          style={[styles.input, leftIcon ? { paddingLeft: 0 } : null]}
          placeholderTextColor={Colors.textMuted}
          secureTextEntry={isPassword && !showPassword}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {isPassword ? (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.rightIcon}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={Colors.textMuted}
            />
          </TouchableOpacity>
        ) : rightIcon ? (
          <View style={styles.rightIcon}>{rightIcon}</View>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Theme.spacing.md,
  },
  label: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Theme.spacing.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    height: Theme.inputHeight,
    paddingHorizontal: Theme.spacing.md,
    ...Theme.shadow.sm,
  },
  inputWrapperFocused: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  inputWrapperError: {
    borderColor: Colors.danger,
  },
  input: {
    flex: 1,
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
    height: '100%',
  },
  leftIcon: {
    marginRight: Theme.spacing.sm,
  },
  rightIcon: {
    marginLeft: Theme.spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.xs,
    color: Colors.danger,
    marginTop: Theme.spacing.xs,
  },
});

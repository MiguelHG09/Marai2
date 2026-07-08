// ============================================================
// MaraiHeader — Header con gradiente verde de MARAI
// ============================================================
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

/**
 * Propiedades para el componente MaraiHeader.
 */
interface MaraiHeaderProps {
  /** Titulo principal que se mostrara en el header */
  title?: string;
  /** Determina si se debe mostrar el boton de regresar */
  showBack?: boolean;
  /** Funcion que se ejecuta al presionar el boton de regresar */
  onBack?: () => void;
  /** Elemento opcional para renderizar en el lado derecho del header */
  rightElement?: React.ReactNode;
  /** Si es true, el header tendra un fondo transparente */
  transparent?: boolean;
  /** Array de colores para personalizar el gradiente del header */
  gradientColors?: readonly [string, string, ...string[]];
  /** Color de fondo opcional para la barra de estado */
  statusBarBgColor?: string;
}

/**
 * Componente de cabecera (Header) personalizado para MARAI.
 * Renderiza un gradiente de color y soporta titulo, boton de regreso e iconos a la derecha,
 * ajustandose automaticamente a los insets seguros del dispositivo.
 */
export const MaraiHeader: React.FC<MaraiHeaderProps> = ({
  title,
  showBack = false,
  onBack,
  rightElement,
  transparent = false,
  gradientColors,
  statusBarBgColor,
}) => {
  const insets = useSafeAreaInsets();
  const colors = gradientColors ?? Colors.gradientPrimary;
  const barBg = statusBarBgColor ?? Colors.primaryDark;

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={barBg} />
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.header,
          { paddingTop: insets.top + Theme.spacing.sm },
          transparent && styles.transparent,
        ]}
      >
        <View style={styles.content}>
          {showBack && (
            <TouchableOpacity
              onPress={onBack}
              style={styles.backButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
          )}
          {title && (
            <Text style={[styles.title, showBack && styles.titleWithBack]}>
              {title}
            </Text>
          )}
          {rightElement && (
            <View style={styles.rightElement}>{rightElement}</View>
          )}
        </View>
      </LinearGradient>
    </>
  );
};

/**
 * Franja del header con gradiente (Header Strip).
 * Se utiliza principalmente en pantallas de autenticacion para rellenar el area de la barra de estado
 * con un degradado visualmente atractivo, sin incluir componentes de navegacion adicionales.
 */
export const MaraiHeaderStrip: React.FC = () => {
  const insets = useSafeAreaInsets();
  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <LinearGradient
        colors={['#5DCAA5', '#BFECE0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.strip, { height: 50 + insets.top, paddingTop: insets.top }]}
      />
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Theme.spacing.md,
    paddingBottom: Theme.spacing.md,
  },
  strip: {
    height: 60,
  },
  transparent: {
    backgroundColor: 'transparent',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  backButton: {
    marginRight: Theme.spacing.sm,
    padding: Theme.spacing.xs,
  },
  backIcon: {
    fontSize: 22,
    color: Colors.white,
    fontFamily: Theme.fonts.bold,
  },
  title: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: Colors.white,
    flex: 1,
  },
  titleWithBack: {
    flex: 1,
  },
  rightElement: {
    marginLeft: 'auto',
  },
});

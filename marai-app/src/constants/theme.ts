// ============================================================
// MARAI — Sistema de Tema (Espaciado, Radios, Sombras, Tipografía)
// ============================================================
import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Breakpoints para responsividad Android
export const isSmallScreen = SCREEN_WIDTH < 360;
export const isMediumScreen = SCREEN_WIDTH >= 360 && SCREEN_WIDTH < 414;
export const isLargeScreen = SCREEN_WIDTH >= 414;

// Escala responsive basada en diseño base de 390px
const scale = SCREEN_WIDTH / 390;
/**
 * Funcion de escalado responsive que multiplica una dimension base por la escala
 * calculada segun el ancho de pantalla del dispositivo actual.
 */
export const rs = (size: number) => Math.round(size * scale);

/**
 * Objeto de configuracion del tema global de la aplicacion.
 * Agrupa las directrices de espaciado, radios de bordes, tipografia (con fuentes Nunito),
 * sombras predefinidas y dimensiones comunes de componentes interactivos.
 */
export const Theme = {
  // Espaciado
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 110,
  },

  // Radios de bordes
  radius: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    full: 999,
  },

  // Tipografía (con Nunito)
  fonts: {
    regular: 'Nunito_400Regular',
    semiBold: 'Nunito_600SemiBold',
    bold: 'Nunito_700Bold',
    extraBold: 'Nunito_800ExtraBold',
  },

  fontSize: {
    xs: 11,
    sm: 13,
    md: 15,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 34,
  },

  // Sombras
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.10,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.14,
      shadowRadius: 16,
      elevation: 8,
    },
  },

  // Dimensiones de pantalla
  screen: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },

  // Alturas fijas
  headerHeight: 80,
  tabBarHeight: 72,
  buttonHeight: 52,
  inputHeight: 52,
};

export type SpacingKey = keyof typeof Theme.spacing;
export type RadiusKey = keyof typeof Theme.radius;

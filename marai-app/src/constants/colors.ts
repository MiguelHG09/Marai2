// ============================================================
// MARAI — Sistema de Colores
// Basado en el branding oficial de Marai
// ============================================================

/**
 * Paleta de colores oficial de MARAI.
 * Define la guia de estilos visuales para backgrounds, textos, la suscripcion Marai Plus,
 * los afiliados y los estados del semaforo de vibrancia de la mascota.
 */
export const Colors = {
  // Verdes principales (identidad Marai - Opción A: Bosque Sereno)
  primary: '#5DCAA5',        // Teal principal (mascota boost)
  primaryDark: '#1D9E75',    // Teal oscuro (nav / header)
  primaryLight: '#BFECE0',   // Teal claro
  primaryPastel: '#E7F3EB',  // Teal pastel (cards o fondos suaves)

  // Backgrounds
  background: '#F1EFE8',     // Gris cálido oficial (fondo general)
  backgroundWarm: '#F7F5EE', // Crema más cálido
  surface: '#FFFFFF',        // Superficie blanca (cards)
  surfaceElevated: '#FAF9F5',// Cards elevadas / contraste

  // Texto
  textPrimary: '#1F2937',    // Casi negro
  textSecondary: '#4B5563',  // Gris medio oscuro
  textMuted: '#9CA3AF',      // Gris claro
  textOnPrimary: '#FFFFFF',  // Blanco sobre verde

  // Marai Plus (lavanda / púrpura de Opción A y Opción C)
  plus: '#7F77DD',           // Lavanda media (Botón CTA)
  plusDark: '#534AB7',       // Púrpura fuerte (Nav/Header Opción C)
  plusLight: '#EEEDFE',      // Lavanda claro (Tarjeta Vibe Check)
  plusPastel: '#F0EEF4',     // Lavanda pastel

  // Afiliados / Partners (naranja / ámbar de Opción B)
  partner: '#EF9F27',        // Ámbar acento
  partnerLight: '#FAEEDA',   // Ámbar claro / tarjetas recompensa
  partnerDark: '#D85A30',    // Coral oscuro / header Opción B

  // Estados funcionales
  success: '#22C55E',        // Verde éxito
  successLight: '#DCFCE7',   // Verde éxito claro
  warning: '#F59E0B',        // Ámbar advertencia
  warningLight: '#FEF3C7',   // Ámbar claro
  danger: '#EF4444',         // Rojo peligro
  dangerLight: '#FEE2E2',    // Rojo claro
  info: '#3B82F6',           // Azul info

  // Semáforo de Vibrancia (Estados de la mascota)
  stateOptimo: '#5DCAA5',    // Teal
  stateAlerta: '#EF9F27',    // Ámbar
  stateEstres: '#F0997B',    // Coral
  stateCritico: '#E24B4A',   // Rojo
  stateEstimacion: '#AFA9EC',// Lavanda

  // Bordes y divisores
  border: '#E5E7EB',
  borderStrong: '#D1D5DB',
  divider: '#F3F0EB',

  // Sombras (usadas en estilos de sombra)
  shadow: 'rgba(0, 0, 0, 0.06)',
  shadowMedium: 'rgba(0, 0, 0, 0.10)',

  // Gradientes (usar con expo-linear-gradient)
  gradientPrimary: ['#5DCAA5', '#1D9E75'] as const,
  gradientPrimaryLight: ['#BFECE0', '#5DCAA5'] as const,
  gradientSky: ['#BFECE0', '#F1EFE8'] as const,
  gradientLavender: ['#EEEDFE', '#FFFFFF'] as const,
  gradientPlus: ['#7F77DD', '#534AB7'] as const,
  gradientWarm: ['#FAF9F5', '#F1EFE8'] as const,
  gradientBlueSky: ['#C7D7E3', '#70AAE4'] as const, // Degradado vertical azul de inicio.png

  // Transparentes
  overlay: 'rgba(0, 0, 0, 0.4)',
  overlayLight: 'rgba(0, 0, 0, 0.15)',
  white: '#FFFFFF',
  transparent: 'transparent',
};

export type ColorKey = keyof typeof Colors;

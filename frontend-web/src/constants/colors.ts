// ============================================================
// MARAI — Sistema de Colores (Web)
// Portado desde frontend/src/constants/colors.ts (paleta móvil)
// + neutros cálidos nuevos del Figma web (Landing/Login Partners)
// ============================================================

/**
 * Paleta de colores oficial de MARAI para el frontend web.
 * Reusa los mismos valores que el móvil donde coinciden con el diseño de Figma,
 * y agrega los neutros cálidos propios del portal web (no presentes en el móvil).
 */
export const Colors = {
  // Verdes principales (identidad Marai - Opción A: Bosque Sereno)
  primary: '#5DCAA5',        // Teal principal
  primaryDark: '#1D9E75',    // Teal oscuro (nav / header / precios)
  primaryLight: '#BFECE0',   // Teal claro
  primaryPastel: '#E7F3EB',  // Teal pastel (cards o fondos suaves)
  primaryDarkHover: '#179066',  // Hover del botón sólido teal (Marai/Button/Primary Teal)
  primaryDarkPressed: '#117550',// Pressed del botón sólido teal

  // Backgrounds
  background: '#F1EFE8',     // Gris cálido oficial (fondo general)
  backgroundWarm: '#F7F5EE', // Crema más cálido
  surface: '#FFFFFF',        // Superficie blanca (cards)
  surfaceElevated: '#FAF9F5',// Cards elevadas / contraste

  // Texto (escala fría, heredada del móvil)
  textPrimary: '#1F2937',    // Casi negro
  textSecondary: '#4B5563',  // Gris medio oscuro
  textMuted: '#9CA3AF',      // Gris claro
  textOnPrimary: '#FFFFFF',  // Blanco sobre verde

  // Neutros cálidos (Figma web — Landing/Login Partners, nodos 21:2 y 89:261)
  // No existen en la paleta móvil (que usa la escala fría de arriba).
  textDarkWarm: '#2C2C2A',    // Headings / texto principal del web
  textBodyWarm: '#444441',    // Texto de cuerpo
  textMutedWarm: '#888780',   // Texto secundario / labels
  textDisabledWarm: '#C0BDBA',// Texto deshabilitado (ítems no incluidos en planes)
  borderWarm: '#D3D1C7',      // Bordes de inputs y cards

  // Fondos y bordes suaves de cards (Figma web — Landing Page Partners, nodo 21:2)
  featureTealBg: '#E1F5EE',     // Fondo card "Motor IA" / iconos circulares (checks, stats)
  featureTealBorder: '#B8EAD8', // Borde card "Motor IA"
  featureAmberBorder: '#F0D89A',// Borde card "Métricas" (el fondo ya es partnerLight)
  featurePurpleBorder: '#C5C1F5',// Borde card "Planes" (el fondo ya es plusLight)
  dividerWarm: '#E0DED5',       // Hairline del header y de la sección de stats

  // Marai Plus (lavanda / púrpura de Opción A y Opción C)
  plus: '#7F77DD',           // Lavanda media (Botón CTA)
  plusDark: '#534AB7',       // Púrpura fuerte (Nav/Header, CTAs primarios del web)
  plusLight: '#EEEDFE',      // Lavanda claro (cards, caja de roles del login)
  plusPastel: '#F0EEF4',     // Lavanda pastel
  plusDarkHover: '#4540A0',  // Hover del botón sólido púrpura (Marai/Button/Primary Purple)
  plusDarkPressed: '#3A338A',// Pressed del botón sólido púrpura

  // Afiliados / Partners (naranja / ámbar de Opción B)
  partner: '#EF9F27',        // Ámbar acento
  partnerLight: '#FAEEDA',   // Ámbar claro / tarjetas recompensa
  partnerDark: '#D85A30',    // Coral oscuro / estados de error
  partnerHover: '#D48D1E',   // Hover del botón sólido ámbar (Marai/Button/Primary Amber)
  partnerPressed: '#B87519', // Pressed del botón sólido ámbar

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

  // Sombras (usadas en box-shadow)
  shadow: 'rgba(0, 0, 0, 0.06)',
  shadowMedium: 'rgba(0, 0, 0, 0.10)',

  // Gradientes
  gradientPrimary: ['#5DCAA5', '#1D9E75'] as const,
  gradientPrimaryLight: ['#BFECE0', '#5DCAA5'] as const,
  gradientSky: ['#BFECE0', '#F1EFE8'] as const,
  gradientLavender: ['#EEEDFE', '#FFFFFF'] as const,
  gradientPlus: ['#7F77DD', '#534AB7'] as const,
  gradientWarm: ['#FAF9F5', '#F1EFE8'] as const,
  gradientBlueSky: ['#C7D7E3', '#70AAE4'] as const,

  // Transparentes
  overlay: 'rgba(0, 0, 0, 0.4)',
  overlayLight: 'rgba(0, 0, 0, 0.15)',
  white: '#FFFFFF',
  transparent: 'transparent',
};

export type ColorKey = keyof typeof Colors;

// import * as Notifications from 'expo-notifications';
import { Platform, Alert } from 'react-native';

// NOTA: expo-notifications fue removido de Expo Go en SDK 53. 
// Para desarrollo en Expo Go, simularemos las notificaciones usando Alerts.
// Para producción, se requerirá un "Development Build" (EAS Build).

export const notificationService = {
  /**
   * Pide permiso al usuario para enviar notificaciones locales.
   */
  async requestPermissions() {
    // Simulación de permisos concedidos
    return true;
  },

  /**
   * Programa una notificación de prueba en X segundos.
   */
  async scheduleTestNotification() {
    // Simulamos un retraso de 3 segundos
    setTimeout(() => {
      Alert.alert(
        "🧠 MARAI Vibe Check",
        "¡Hola! Esta es tu notificación de prueba. (Simulada en Expo Go)"
      );
    }, 3000);
    return true;
  },

  /**
   * Borra notificaciones pendientes y programa las nuevas según la rutina del usuario.
   */
  async rescheduleRoutines(config: {
    workStart: string;
    workEnd: string;
    vibeChecks: boolean;
    breaks: boolean;
    hydration: boolean;
  }) {
    // 1. Limpiar las notificaciones programadas anteriormente
    console.log("Simulando limpieza de notificaciones antiguas...");

    // 2. Programar las nuevas
    console.log("Simulando programación de notificaciones de rutina:", config);
    // En Expo Go no podemos usar Notifications.scheduleNotificationAsync
    // Aquí iría el código real en producción con EAS Build.
  }
};

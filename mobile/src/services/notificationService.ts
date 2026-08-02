import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configurar cómo se comportan las notificaciones cuando la app está abierta (foreground)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const notificationService = {
  /**
   * Pide permiso al usuario para enviar notificaciones locales.
   */
  async requestPermissions() {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  },

  /**
   * Programa una notificación de prueba en X segundos.
   */
  async scheduleTestNotification() {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return false;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🧠 MARAI Vibe Check",
        body: "¡Hola! Esta es tu notificación de prueba. Todo funciona perfecto.",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3
      },
    });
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
    await Notifications.cancelAllScheduledNotificationsAsync();

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return;

    // TODO: La lógica real de extraer las horas de '09:00 AM' y programar con DailyTrigger.
    // Por ahora, programamos notificaciones diarias estáticas si tienen activos los switches.
    // En una implementación final, se parsean los strings de 'workStart'.

    if (config.vibeChecks) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "MARAI • Vibe Check",
          body: "Han pasado un par de horas en tu jornada. ¿Cómo está tu nivel de estrés?",
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 15, // 3:00 PM (Ejemplo fijo)
          minute: 0,
        },
      });
    }

    if (config.breaks) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "MARAI • Pausa Activa",
          body: "¿Hacemos una pausa de 2 minutos para estirar y respirar?",
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 11, // 11:00 AM (Ejemplo fijo)
          minute: 30,
        },
      });
    }

    if (config.hydration) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "💧 Hora de hidratarse",
          body: "Recuerda tomar un vaso de agua para mantener tu cerebro óptimo.",
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 13, // 1:00 PM
          minute: 0,
        },
      });
    }
  }
};

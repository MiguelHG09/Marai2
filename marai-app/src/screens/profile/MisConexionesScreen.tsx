// ============================================================
// MisConexionesScreen — APIs conectadas
// ============================================================
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiCard } from '../../components/common/MaraiCard';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { calendarService } from '../../services/calendarService';

interface Props { navigation: any; }

type ApiStatus = 'active' | 'expired' | 'disconnected';

interface ApiConnection {
  id: string;
  name: string;
  details: string;
  status: ApiStatus;
  lastSync?: string;
}

const MOCK_CONNECTIONS: ApiConnection[] = [
  { id: 'health', name: 'Health (Google Fit)', details: 'Sueño · Pasos · FC', status: 'active', lastSync: 'hoy 08:14' },
  { id: 'calendar', name: 'Google Calendar', details: 'Sesión expiró hace 2 días', status: 'expired' },
  { id: 'maps', name: 'Google Maps / Waze', details: 'Tráfico · Trayectos', status: 'active', lastSync: 'hoy 07:50' },
  { id: 'screentime', name: 'Screen Time', details: '', status: 'disconnected' },
];

const STATUS_CONFIG = {
  active: { label: 'Activa', icon: 'checkmark-circle-outline' as const, color: Colors.success, bg: Colors.successLight },
  expired: { label: 'Expirada', icon: 'warning-outline' as const, color: Colors.warning, bg: Colors.warningLight },
  disconnected: { label: 'No vinculada', icon: 'close-circle-outline' as const, color: Colors.textMuted, bg: Colors.surfaceElevated },
};

/**
 * Pantalla que administra las conexiones del usuario con APIs externas de salud y productividad (MisConexionesScreen).
 * Muestra el estado actual de cada conexion (activa, expirada, no vinculada) y provee opciones
 * para reconectar o vincular nuevas fuentes de datos.
 */
export default function MisConexionesScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [connections, setConnections] = useState(MOCK_CONNECTIONS);

  const handleCalendarSync = async () => {
    if (isSyncingCalendar) {
      return;
    }

    if (!user?.id) {
      Alert.alert(
        'Sesión no disponible',
        'Debes iniciar sesión para sincronizar tu calendario.',
      );
      return;
    }

    try {
      setIsSyncingCalendar(true);

      const result = await calendarService.syncUpcomingEvents(user.id);

      if (result.status === 'permission_denied') {
        Alert.alert(
          'Permiso necesario',
          'Marai necesita permiso para leer el calendario del dispositivo.',
        );
        return;
      }

      if (result.status === 'no_calendars') {
        Alert.alert(
          'Sin calendarios',
          'No encontramos calendarios disponibles en tu dispositivo.',
        );
        return;
      }

      const syncTime = new Date(result.syncedAt).toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
      });

      setConnections((currentConnections) =>
        currentConnections.map((connection) =>
          connection.id === 'calendar'
            ? {
              ...connection,
              name: 'Calendario del dispositivo',
              details: 'Eventos locales · Próximos 7 días',
              status: 'active',
              lastSync: `hoy ${syncTime}`,
            }
            : connection,
        ),
      );

      if (result.status === 'no_events') {
        Alert.alert(
          'Sin eventos',
          'No hay eventos en los próximos 7 días.',
        );
        return;
      }

      if (result.status === 'up_to_date') {
        Alert.alert(
          'Calendario actualizado',
          'Todos los eventos del período ya estaban sincronizados.',
        );
        return;
      }

      Alert.alert(
        'Sincronización completa',
        `Se guardaron ${result.insertedCount} de ${result.readCount} eventos encontrados.`,
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Ocurrió un error inesperado al sincronizar el calendario.';

      Alert.alert('Error de sincronización', message);
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  const handleReconnect = (id: string) => {
    if (id === 'calendar') {
      void handleCalendarSync();
      return;
    }

    Alert.alert(
      'Reconectar',
      'Esta acción abrirá el flujo OAuth del backend.',
    );
  };

  const handleLink = (id: string) => {
    if (id === 'calendar') {
      void handleCalendarSync();
      return;
    }

    Alert.alert(
      'Vincular',
      'Esta acción abrirá el flujo de vinculación del backend.',
    );
  };


  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <MaraiButton title="← Volver a perfil" onPress={() => navigation.goBack()} variant="secondary" style={styles.backBtn} />

        <Text style={styles.title}>Mis conexiones</Text>
        <Text style={styles.subtitle}>Última sync: hoy 08:14 AM</Text>

        {connections.map((conn) => {
          const config = STATUS_CONFIG[conn.status];
          return (
            <MaraiCard key={conn.id} style={styles.apiCard}>
              <View style={styles.apiHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.apiName}>{conn.name}</Text>
                  {conn.details ? <Text style={styles.apiDetails}>{conn.details}{conn.lastSync ? ` · Última sync: ${conn.lastSync}` : ''}</Text> : null}
                </View>
                <View style={[styles.statusBadge, { backgroundColor: config.bg, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
                  <Ionicons name={config.icon} size={12} color={config.color} />
                  <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
                </View>
              </View>
              {conn.status === 'expired' && (
                <MaraiButton title="Reconectar" onPress={() => handleReconnect(conn.id)} variant="primary" style={styles.actionBtn} />
              )}
              {conn.status === 'disconnected' && (
                <MaraiButton title="Vincular" onPress={() => handleLink(conn.id)} variant="outline" style={styles.actionBtn} />
              )}
            </MaraiCard>
          );
        })}

        <Text style={styles.footer}>Sync automática 3x/día · Manual al abrir app</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: Theme.spacing.lg, paddingTop: Theme.spacing.lg, paddingBottom: Theme.spacing.xxxl },
  backBtn: { marginBottom: Theme.spacing.lg },
  title: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.xl, color: Colors.textPrimary, marginBottom: 4 },
  subtitle: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textMuted, marginBottom: Theme.spacing.lg },
  apiCard: { padding: Theme.spacing.md, marginBottom: Theme.spacing.md },
  apiHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Theme.spacing.sm },
  apiName: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.base, color: Colors.textPrimary, flex: 1, marginRight: Theme.spacing.sm },
  apiDetails: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textMuted, marginTop: 2 },
  statusBadge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: Theme.radius.full },
  statusText: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.xs },
  actionBtn: { marginTop: Theme.spacing.sm },
  footer: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.xs, color: Colors.textMuted, textAlign: 'center', marginTop: Theme.spacing.md },
});

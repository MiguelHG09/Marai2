// ============================================================
// ConfigNotificacionesScreen — Configuración de rutinas y notificaciones
// ============================================================
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiCard } from '../../components/common/MaraiCard';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services/notificationService';

interface Props { navigation: any; }

export default function ConfigNotificacionesScreen({ navigation }: Props) {
  const { user } = useAuth();
  
  // Tiempos de rutina
  const [workStart, setWorkStart] = useState('09:00 AM');
  const [workEnd, setWorkEnd] = useState('05:00 PM');
  const [gymStart, setGymStart] = useState('06:00 PM');
  const [sleepStart, setSleepStart] = useState('10:30 PM');
  
  // Tipos de notificaciones
  const [vibeChecks, setVibeChecks] = useState(true);
  const [breaks, setBreaks] = useState(true);
  const [hydration, setHydration] = useState(false);

  useEffect(() => {
    loadSettings();
    notificationService.requestPermissions();
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(`marai_routines_${user?.id}`);
      if (saved) {
        const data = JSON.parse(saved);
        setWorkStart(data.workStart || '09:00 AM');
        setWorkEnd(data.workEnd || '05:00 PM');
        setGymStart(data.gymStart || '06:00 PM');
        setSleepStart(data.sleepStart || '10:30 PM');
        if (data.vibeChecks !== undefined) setVibeChecks(data.vibeChecks);
        if (data.breaks !== undefined) setBreaks(data.breaks);
        if (data.hydration !== undefined) setHydration(data.hydration);
      }
    } catch (e) {
      console.error("Error loading routine settings");
    }
  };

  const handleSave = async () => {
    try {
      const data = {
        workStart, workEnd, gymStart, sleepStart, vibeChecks, breaks, hydration
      };
      await AsyncStorage.setItem(`marai_routines_${user?.id}`, JSON.stringify(data));
      
      // Programar las notificaciones reales
      await notificationService.rescheduleRoutines(data);
      
      Alert.alert('Configuración guardada', 'MARAI ha actualizado tus rutinas. Las notificaciones se adaptarán a tus nuevos horarios.');
    } catch (e) {
      Alert.alert('Error', 'No se pudo guardar la configuración.');
    }
  };

  const handleTestNotification = async () => {
    const success = await notificationService.scheduleTestNotification();
    if (success) {
      Alert.alert('Prueba enviada', 'Deberías recibir una notificación en 3 segundos. Cierra o sal de la app para verla en tu centro de notificaciones.');
    } else {
      Alert.alert('Permiso denegado', 'Debes habilitar las notificaciones en los ajustes de tu teléfono.');
    }
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <MaraiButton title="Volver a Perfil" onPress={() => navigation.goBack()} variant="secondary" style={styles.backBtn} />

        <Text style={styles.title}>Rutinas y Notificaciones</Text>
        <Text style={styles.subtitle}>Configura tu día para que MARAI sepa cuándo es el mejor momento para apoyarte sin interrumpir tu flujo.</Text>

        {/* Tiempos de Rutina */}
        <MaraiCard style={styles.card}>
          <Text style={styles.sectionTitle}>Horarios Base</Text>
          
          <Text style={styles.settingLabel}>Jornada Laboral / Estudio</Text>
          <View style={styles.timeRow}>
            <View style={styles.timeBox}><Text style={styles.timeLabel}>Inicio: {workStart}</Text></View>
            <View style={styles.timeBox}><Text style={styles.timeLabel}>Fin: {workEnd}</Text></View>
          </View>
          
          <View style={styles.divider} />
          
          <Text style={styles.settingLabel}>Actividad Física</Text>
          <View style={styles.timeRow}>
            <View style={styles.timeBox}><Text style={styles.timeLabel}>Comienza: {gymStart}</Text></View>
          </View>

          <View style={styles.divider} />
          
          <Text style={styles.settingLabel}>Descanso / Sueño</Text>
          <View style={styles.timeRow}>
            <View style={styles.timeBox}><Text style={styles.timeLabel}>Hora de dormir: {sleepStart}</Text></View>
          </View>
        </MaraiCard>

        {/* Tipos de Intervencion */}
        <MaraiCard style={styles.card}>
          <Text style={styles.sectionTitle}>Intervenciones de MARAI</Text>
          
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Chequeos de Estrés (Vibe Checks)</Text>
              <Text style={styles.helperText}>MARAI preguntará por tu estado emocional durante el horario laboral.</Text>
            </View>
            <Switch value={vibeChecks} onValueChange={setVibeChecks} trackColor={{ false: Colors.border, true: Colors.primary }} />
          </View>

          <View style={styles.divider} />

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Pausas Activas</Text>
              <Text style={styles.helperText}>Sugerencias breves de respiración o estiramiento.</Text>
            </View>
            <Switch value={breaks} onValueChange={setBreaks} trackColor={{ false: Colors.border, true: Colors.primary }} />
          </View>

          <View style={styles.divider} />

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Hidratación</Text>
              <Text style={styles.helperText}>Recordatorios amigables para tomar agua.</Text>
            </View>
            <Switch value={hydration} onValueChange={setHydration} trackColor={{ false: Colors.border, true: Colors.primary }} />
          </View>
        </MaraiCard>

        {/* Preview de notificación */}
        <Text style={styles.previewTitle}>Vista previa de interacción</Text>
        <MaraiCard style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewAvatar}>
              <Text style={styles.previewAvatarText}>M</Text>
            </View>
            <View>
              <Text style={styles.previewApp}>MARAI • Pausa Activa</Text>
              <Text style={styles.previewTime}>ahora</Text>
            </View>
          </View>
          <Text style={styles.previewText}>
            Llevas varias horas en tu jornada laboral. ¿Hacemos una pausa de 2 minutos para respirar y bajar tensiones?
          </Text>
          <View style={styles.previewActions}>
            <TouchableOpacity style={styles.previewActionBtn}>
              <Text style={styles.previewActionText}>Sí, respirar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.previewActionBtn, styles.previewActionOutline]}>
              <Text style={styles.previewActionTextOutline}>Más tarde</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.testNotificationBtn} onPress={handleTestNotification}>
            <Ionicons name="notifications-outline" size={18} color={Colors.white} />
            <Text style={styles.testNotificationText}>Probar notificación ahora</Text>
          </TouchableOpacity>
        </MaraiCard>

        <MaraiButton title="Guardar configuración" onPress={handleSave} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: Theme.spacing.lg, paddingTop: Theme.spacing.lg, paddingBottom: Theme.spacing.xxxl },
  backBtn: { marginBottom: Theme.spacing.lg },
  title: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.xl, color: Colors.textPrimary, marginBottom: 4 },
  subtitle: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textSecondary, marginBottom: Theme.spacing.lg },
  card: { padding: Theme.spacing.lg, marginBottom: Theme.spacing.lg },
  sectionTitle: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.lg, color: Colors.primary, marginBottom: Theme.spacing.md },
  settingLabel: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.base, color: Colors.textPrimary },
  helperText: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.xs, color: Colors.textMuted, marginTop: 4, paddingRight: 10 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Theme.spacing.sm },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Theme.spacing.md },
  timeRow: { flexDirection: 'row', gap: Theme.spacing.sm, marginTop: Theme.spacing.sm },
  timeBox: { flex: 1, backgroundColor: Colors.surfaceElevated, borderRadius: Theme.radius.md, padding: Theme.spacing.md, borderWidth: 1, borderColor: Colors.border },
  timeLabel: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
  previewTitle: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.lg, color: Colors.textPrimary, marginBottom: Theme.spacing.md },
  previewCard: { padding: Theme.spacing.md, marginBottom: Theme.spacing.lg },
  previewHeader: { flexDirection: 'row', gap: Theme.spacing.sm, alignItems: 'center', marginBottom: Theme.spacing.md },
  previewAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  previewAvatarText: { color: Colors.white, fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.lg },
  previewApp: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.sm, color: Colors.textPrimary },
  previewTime: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.xs, color: Colors.textMuted },
  previewText: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textPrimary, marginBottom: Theme.spacing.md },
  previewActions: { flexDirection: 'row', gap: Theme.spacing.sm, flexWrap: 'wrap' },
  previewActionBtn: { paddingVertical: 6, paddingHorizontal: Theme.spacing.md, borderRadius: Theme.radius.full, backgroundColor: Colors.primary },
  previewActionOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: Colors.border },
  previewActionText: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.xs, color: Colors.white },
  previewActionTextOutline: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.xs, color: Colors.textSecondary },
  testNotificationBtn: { marginTop: Theme.spacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primaryDark, padding: Theme.spacing.sm, borderRadius: Theme.radius.md, gap: 8 },
  testNotificationText: { color: Colors.white, fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.sm }
});

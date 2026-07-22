// ============================================================
// ConfigNotificacionesScreen — Configuración de notificaciones
// ============================================================
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiCard } from '../../components/common/MaraiCard';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

interface Props { navigation: any; }

/**
 * Pantalla de configuracion de notificaciones del perfil del usuario.
 * Permite activar o desactivar notificaciones proactivas, limitar el numero maximo de alertas diarias,
 * y configurar el horario de "no molestar". Ademas muestra una vista previa interactiva.
 */
export default function ConfigNotificacionesScreen({ navigation }: Props) {
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [maxAlertas, setMaxAlertas] = useState(3);
  const [noMolestarDesde, setNoMolestarDesde] = useState('10:00 PM');
  const [noMolestarHasta, setNoMolestarHasta] = useState('07:00 AM');

  // TODO: Conectar con backend - PUT /user/notifications
  const handleSave = () => {
    Alert.alert('Guardado', 'Configuración de notificaciones actualizada.');
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <MaraiButton title="← Volver a Perfil" onPress={() => navigation.goBack()} variant="secondary" style={styles.backBtn} />

        <Text style={styles.title}>Config. notificaciones</Text>

        <MaraiCard style={styles.card}>
          {/* Toggle notificaciones */}
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Notificaciones proactivas</Text>
            <Switch
              value={notificationsOn}
              onValueChange={setNotificationsOn}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>

          <View style={styles.divider} />

          {/* Max alertas */}
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Máx. alertas por día. [{maxAlertas}]</Text>
            <View style={styles.counterRow}>
              <TouchableOpacity onPress={() => setMaxAlertas(Math.max(1, maxAlertas - 1))} style={styles.counterBtn}>
                <Ionicons name="remove-circle-outline" size={24} color={Colors.primaryDark} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setMaxAlertas(Math.min(10, maxAlertas + 1))} style={styles.counterBtn}>
                <Ionicons name="add-circle-outline" size={24} color={Colors.primaryDark} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          {/* No molestar */}
          <Text style={styles.settingLabel}>Horario no molestar</Text>
          <View style={styles.timeRow}>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Desde: {noMolestarDesde}</Text>
            </View>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Hasta: {noMolestarHasta}</Text>
            </View>
          </View>
        </MaraiCard>

        {/* Preview de notificación */}
        <Text style={styles.previewTitle}>Vista previa de notificación</Text>
        <MaraiCard style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewAvatar}>
              <Text style={styles.previewAvatarText}>M</Text>
            </View>
            <View>
              <Text style={styles.previewApp}>Marai</Text>
              <Text style={styles.previewTime}>ahora</Text>
            </View>
          </View>
          <Text style={styles.previewText}>
            Se acerca tu reunión de las 3pm. ¿Tomamos 2 minutos para respirar?
          </Text>
          <View style={styles.previewActions}>
            <TouchableOpacity style={styles.previewActionBtn}>
              <Text style={styles.previewActionText}>Respiración</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.previewActionBtn, styles.previewActionOutline]}>
              <Text style={styles.previewActionTextOutline}>Ver ruta alterna</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.previewActionBtn, styles.previewActionOutline]}>
              <Text style={styles.previewActionTextOutline}>Ignorar</Text>
            </TouchableOpacity>
          </View>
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
  title: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.xl, color: Colors.textPrimary, marginBottom: Theme.spacing.lg },
  card: { padding: Theme.spacing.lg, marginBottom: Theme.spacing.lg },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Theme.spacing.sm },
  settingLabel: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.base, color: Colors.textPrimary, flex: 1 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Theme.spacing.sm },
  counterRow: { flexDirection: 'row', gap: Theme.spacing.xs },
  counterBtn: { padding: Theme.spacing.xs },
  counterBtnText: { fontSize: 18, color: Colors.primary, fontFamily: Theme.fonts.bold },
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
});

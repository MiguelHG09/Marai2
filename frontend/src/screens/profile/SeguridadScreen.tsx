// ============================================================
// SeguridadScreen — Seguridad de cuenta y 2FA
// ============================================================
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiCard } from '../../components/common/MaraiCard';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

interface Props { navigation: any; }

const MOCK_SESSIONS = [
  { id: '1', device: 'iPhone 13', location: 'Tegucigalpa', time: 'Activa ahora', isCurrent: true },
  { id: '2', device: 'Chrome Win', location: '', time: '2 días atrás', isCurrent: false },
];

const MOCK_ACTIVITY = [
  { text: 'Cambio de contraseña', time: 'ayer 10:32 AM', isWarning: false },
  { text: 'Login exitoso — hoy 8:15 AM', time: 'IP registrada', isWarning: false },
  { text: 'Intento fallido', time: 'ayer 9:01 AM', isWarning: true },
];

/**
 * Pantalla que permite gestionar la seguridad de la cuenta del usuario (SeguridadScreen) en MARAI.
 * Proporciona el control de sesiones activas (con opcion de cerrar otras sesiones),
 * activacion de la autenticacion de dos factores (2FA) y visualizacion del historial de actividad reciente.
 */
export default function SeguridadScreen({ navigation }: Props) {
  const [twoFaEnabled, setTwoFaEnabled] = useState(false);

  // TODO: Conectar con backend - DELETE /sessions
  const handleCloseSessions = () => {
    Alert.alert('Cerrar sesiones', '¿Cerrar todas las demás sesiones activas?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', style: 'destructive', onPress: () => Alert.alert('✓', 'Otras sesiones cerradas.') },
    ]);
  };

  // TODO: Conectar con backend - PUT /security/2fa
  const handleToggle2FA = (val: boolean) => {
    setTwoFaEnabled(val);
    Alert.alert('2FA', val ? '2FA activado. Recibirás un código por SMS.' : '2FA desactivado.');
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <MaraiButton title="← Volver a perfil" onPress={() => navigation.goBack()} variant="secondary" style={styles.backBtn} />

        <Text style={styles.title}>Seguridad de cuenta</Text>

        {/* Sesiones activas */}
        <MaraiCard style={styles.card}>
          {MOCK_SESSIONS.map((sess) => (
            <View key={sess.id} style={[styles.sessionRow, sess.id !== MOCK_SESSIONS[0].id && styles.sessionBorder]}>
              <Text style={styles.sessionIcon}>{sess.isCurrent ? '📱' : '💻'}</Text>
              <Text style={styles.sessionText}>
                {sess.device}{sess.location ? ` — ${sess.location}` : ''} · {sess.time}
              </Text>
            </View>
          ))}
          <MaraiButton title="Cerrar otras sesiones" onPress={handleCloseSessions} variant="danger" style={styles.sessionBtn} />
        </MaraiCard>

        {/* 2FA */}
        <MaraiCard style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Activar 2FA</Text>
            <Switch
              value={twoFaEnabled}
              onValueChange={handleToggle2FA}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Método: SMS / App Autenticador</Text>
            <Text style={styles.rowArrow}>›</Text>
          </View>
        </MaraiCard>

        {/* Historial de actividad */}
        <Text style={styles.sectionTitle}>Historial de actividad</Text>
        <MaraiCard style={styles.card}>
          {MOCK_ACTIVITY.map((act, i) => (
            <View key={i} style={[styles.actRow, i > 0 && styles.actBorder]}>
              <Text style={[styles.actText, act.isWarning && styles.actWarning]}>
                {act.text}
              </Text>
              <Text style={styles.actTime}>{act.time}</Text>
            </View>
          ))}
          <TouchableOpacity style={styles.auditLink}>
            <Text style={styles.auditText}>Audit log completo en ajustes</Text>
          </TouchableOpacity>
        </MaraiCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: Theme.spacing.lg, paddingTop: Theme.spacing.lg, paddingBottom: Theme.spacing.xxxl },
  backBtn: { marginBottom: Theme.spacing.lg },
  title: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.xl, color: Colors.textPrimary, marginBottom: Theme.spacing.lg },
  card: { padding: Theme.spacing.lg, marginBottom: Theme.spacing.md },
  sessionRow: { flexDirection: 'row', alignItems: 'center', gap: Theme.spacing.sm, paddingVertical: Theme.spacing.sm },
  sessionBorder: { borderTopWidth: 1, borderTopColor: Colors.border },
  sessionIcon: { fontSize: 18 },
  sessionText: { flex: 1, fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textPrimary },
  sessionBtn: { marginTop: Theme.spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Theme.spacing.sm },
  rowLabel: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.base, color: Colors.textPrimary, flex: 1 },
  rowArrow: { fontSize: 22, color: Colors.textMuted },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Theme.spacing.xs },
  sectionTitle: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.lg, color: Colors.textPrimary, marginBottom: Theme.spacing.md },
  actRow: { paddingVertical: Theme.spacing.sm },
  actBorder: { borderTopWidth: 1, borderTopColor: Colors.border },
  actText: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textPrimary },
  actWarning: { color: Colors.danger },
  actTime: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.xs, color: Colors.textMuted, marginTop: 2 },
  auditLink: { marginTop: Theme.spacing.sm, alignItems: 'center' },
  auditText: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.xs, color: Colors.textMuted },
});

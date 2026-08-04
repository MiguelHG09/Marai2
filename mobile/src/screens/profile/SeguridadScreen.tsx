// ============================================================
// SeguridadScreen — Seguridad de cuenta y 2FA
// ============================================================
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Modal, TextInput } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { supabase } from '../../supabase';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiCard } from '../../components/common/MaraiCard';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

interface Props { navigation: any; }

const MOCK_ACTIVITY = [
  { text: 'Cambio de contraseña', time: 'ayer 10:32 AM', isWarning: false },
  { text: 'Login exitoso — hoy 8:15 AM', time: 'IP registrada', isWarning: false },
  { text: 'Intento fallido', time: 'ayer 9:01 AM', isWarning: true },
];

export default function SeguridadScreen({ navigation }: Props) {
  const [twoFaEnabled, setTwoFaEnabled] = useState(false);
  const [sessions, setSessions] = useState<any[]>([]);
  const [totpUri, setTotpUri] = useState<string | null>(null);
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [showMfaModal, setShowMfaModal] = useState(false);
  const [mfaCode, setMfaCode] = useState('');

  useEffect(() => {
    fetchSessions();
    checkMfaStatus();
  }, []);

  const fetchSessions = async () => {
    try {
      const { data, error } = await (supabase.rpc as any)('get_my_sessions');
      if (data) setSessions(data);
    } catch (e) {
      console.log("No RPC yet");
    }
  };

  const checkMfaStatus = async () => {
    const { data } = await supabase.auth.mfa.listFactors();
    if (data && data.totp.length > 0) {
      setTwoFaEnabled(true);
    }
  };

  const handleCloseSessions = () => {
    Alert.alert('Cerrar sesiones', '¿Cerrar todas las demás sesiones activas?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', style: 'destructive', onPress: async () => {
         const { error } = await (supabase.rpc as any)('revoke_other_sessions');
         if (!error) {
           Alert.alert('✓', 'Otras sesiones cerradas.');
           fetchSessions();
         } else {
           Alert.alert('Error', 'Debes configurar la base de datos primero.');
         }
      }},
    ]);
  };

  const handleToggle2FA = async (val: boolean) => {
    if (val) {
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
      if (error) return Alert.alert('Error', error.message);
      
      setFactorId(data.id);
      setTotpUri(data.totp.uri);
      setTotpSecret(data.totp.secret);
      setShowMfaModal(true);
    } else {
      const { data } = await supabase.auth.mfa.listFactors();
      if (data && data.totp.length > 0) {
        await supabase.auth.mfa.unenroll({ factorId: data.totp[0].id });
        setTwoFaEnabled(false);
        Alert.alert('2FA', '2FA desactivado.');
      }
    }
  };

  const handleVerifyMfa = async () => {
    if (!factorId || mfaCode.length < 6) return;
    const challenge = await supabase.auth.mfa.challenge({ factorId });
    if (challenge.error) return Alert.alert('Error', challenge.error.message);
    
    const verify = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.data.id,
      code: mfaCode
    });
    
    if (verify.error) {
      Alert.alert('Código incorrecto', 'Verifica tu app Authenticator.');
    } else {
      setShowMfaModal(false);
      setTwoFaEnabled(true);
      Alert.alert('✓', '2FA activado correctamente.');
    }
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <MaraiButton title="Volver a perfil" onPress={() => navigation.goBack()} variant="secondary" style={styles.backBtn} />

        <Text style={styles.title}>Seguridad de cuenta</Text>

        {/* Sesiones activas */}
        <MaraiCard style={styles.card}>
          {sessions.length === 0 ? (
            <Text style={styles.sessionText}>Cargando sesiones...</Text>
          ) : (
            sessions.map((sess, index) => {
              const ua = sess.user_agent?.toLowerCase() || '';
              const isMobile = ua.includes('mobile') || ua.includes('ios') || ua.includes('android') || ua.includes('okhttp') || ua.includes('cfnetwork') || ua.includes('dalvik') || ua.includes('expo');
              const dateObj = new Date(sess.updated_at || sess.created_at);
              return (
                <View key={sess.id} style={[styles.sessionRow, index > 0 && styles.sessionBorder]}>
                  <Text style={styles.sessionIcon}>{isMobile ? '📱' : '💻'}</Text>
                  <Text style={styles.sessionText}>
                    {isMobile ? 'Dispositivo Móvil' : 'Navegador Web'} · {dateObj.toLocaleDateString()}
                  </Text>
                </View>
              );
            })
          )}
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
            <Text style={styles.rowLabel}>Método: Google Authenticator</Text>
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

      {/* MFA ENROLL MODAL */}
      <Modal visible={showMfaModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.sectionTitle}>Vincular Authenticator</Text>
            <Text style={{ textAlign: 'center', marginBottom: 10 }}>Escanea este código con tu app de Autenticación (Google Authenticator, Authy, etc).</Text>
            
            {totpUri ? (
              <View style={{ marginVertical: 10, alignSelf: 'center', backgroundColor: '#fff', padding: 10, borderRadius: 10 }}>
                <QRCode value={totpUri} size={150} />
              </View>
            ) : null}

            {totpSecret ? (
              <View style={{ marginBottom: 20, alignItems: 'center' }}>
                <Text style={{ fontSize: 12, color: Colors.textMuted, marginBottom: 4 }}>¿No puedes escanear? Ingresa esta clave secreta manualmente:</Text>
                <Text selectable={true} style={{ fontFamily: Theme.fonts.bold, fontSize: 16, color: Colors.primary, letterSpacing: 1, backgroundColor: Colors.surfaceElevated, padding: 8, borderRadius: 8 }}>
                  {totpSecret}
                </Text>
              </View>
            ) : null}

            <TextInput
              style={{ borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 10, width: '100%', textAlign: 'center', fontSize: 18, marginBottom: 20, backgroundColor: Colors.surfaceElevated }}
              placeholder="000000"
              keyboardType="number-pad"
              maxLength={6}
              value={mfaCode}
              onChangeText={setMfaCode}
            />
            <MaraiButton title="Verificar y Activar" onPress={handleVerifyMfa} style={{ width: '100%' }} />
            <TouchableOpacity onPress={() => setShowMfaModal(false)} style={{ marginTop: 15 }}>
              <Text style={{ color: Colors.textMuted }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: Colors.surface, padding: 20, borderRadius: 16, alignItems: 'center' },
});

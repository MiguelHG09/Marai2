// ============================================================
// ForgotPasswordScreen — Recuperar contraseña
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiInput } from '../../components/common/MaraiInput';
import { MaraiCard } from '../../components/common/MaraiCard';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;
};

/**
 * Pantalla para la recuperacion de contrasenia de usuarios en MARAI.
 * Permite al usuario solicitar un enlace de recuperacion mediante su correo electronico
 * y posteriormente establecer una nueva contrasenia que cumpla con los requisitos minimos.
 */
export default function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // TODO: Conectar con backend Node.js - endpoint POST /auth/forgot-password
  const handleSendLink = async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Error', 'Ingresa un correo válido');
      return;
    }
    setLoading(true);
    await new Promise<void>((r) => setTimeout(r, 1000));
    setLoading(false);
    setEmailSent(true);
  };

  // TODO: Conectar con backend Node.js - endpoint POST /auth/reset-password
  const handleSavePassword = async () => {
    if (newPassword.length < 8) {
      Alert.alert('Error', 'La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }
    setLoading(true);
    await new Promise<void>((r) => setTimeout(r, 1000));
    setLoading(false);
    Alert.alert('¡Listo!', 'Tu contraseña ha sido actualizada', [
      { text: 'Ir al Login', onPress: () => navigation.navigate('Login') },
    ]);
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Volver */}
        <MaraiButton
          title="← Volver"
          onPress={() => navigation.goBack()}
          variant="secondary"
          style={styles.backButton}
        />

        <MaraiCard style={styles.card}>
          <Text style={styles.title}>Recuperar acceso</Text>
          <Text style={styles.subtitle}>
            Ingresa tu correo y te enviamos un enlace
          </Text>

          <MaraiInput
            label=""
            placeholder="example@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <MaraiButton
            title="Enviar enlace"
            onPress={handleSendLink}
            loading={loading}
          />

          {emailSent && (
            <View style={styles.successBox}>
              <Text style={styles.successText}>
                ✓ Enlace enviado{'\n'}
                <Text style={styles.successSubtext}>
                  Revisa tu bandeja. Expira en 15 min
                </Text>
              </Text>
            </View>
          )}

          {/* Advertencia OAuth */}
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              ¿Usaste Google/Apple?{'\n'}
              Recupera tu acceso desde esa plataforma, no desde Marai.
            </Text>
          </View>
        </MaraiCard>

        {/* Sección nueva contraseña (visible si enviaron link) */}
        {emailSent && (
          <MaraiCard style={styles.card}>
            <MaraiInput
              label="Nueva contraseña"
              placeholder="••••••••"
              value={newPassword}
              onChangeText={setNewPassword}
              isPassword
            />
            <MaraiInput
              label="Confirmar contraseña"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              isPassword
            />

            {/* Requisitos */}
            <View style={styles.requirementsBox}>
              {[
                'Debe incluir al menos 8 caracteres.',
                'Al menos una mayúscula.',
                'Al menos un número.',
                'Al menos un símbolo especial @#$%',
              ].map((req, i) => (
                <React.Fragment key={i}>
                  <Text style={styles.requirementText}>
                    ✓ {req}
                  </Text>
                </React.Fragment>
              ))}
            </View>

            <MaraiButton
              title="Guardar nueva contraseña"
              onPress={handleSavePassword}
              loading={loading}
            />
          </MaraiCard>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxl,
  },
  backButton: { marginBottom: Theme.spacing.lg },
  card: { padding: Theme.spacing.lg, marginBottom: Theme.spacing.lg },
  title: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.xl,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Theme.spacing.xs,
  },
  subtitle: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Theme.spacing.lg,
  },
  successBox: {
    backgroundColor: Colors.successLight,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    marginTop: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.success,
  },
  successText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.success,
  },
  successSubtext: {
    fontFamily: Theme.fonts.regular,
    color: Colors.success,
  },
  warningBox: {
    backgroundColor: Colors.warningLight,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    marginTop: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.warning,
  },
  warningText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: '#92400E',
  },
  requirementsBox: {
    backgroundColor: Colors.successLight,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
    gap: Theme.spacing.xs,
  },
  requirementText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.success,
  },
});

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
import { supabase } from '../../supabase';
import { setPauseAuthListener } from '../../context/AuthContext';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;
};

const MIDDLEWARE_URL = 'http://192.168.0.6:8000';

// Pantalla de recuperacion de contraseña via OTP de Supabase (codigo 6 digitos)
export default function ForgotPasswordScreen({ navigation }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Supabase envia un codigo de 6 digitos al correo
  const handleSendCode = async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Error', 'Ingresa un correo electrónico válido');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: false },
      });
      if (error) {
        Alert.alert('Error', 'No se encontró una cuenta con ese correo.');
      } else {
        setStep(2);
        Alert.alert('Código enviado', 'Te hemos enviado un código de verificación a tu correo.');
      }
    } catch (e: any) {
      Alert.alert('Error', 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  // Pasar al paso 3 sin verificar aun para evitar que el AuthContext redirija
  const handleVerifyCode = () => {
    if (!inputCode || inputCode.trim().length < 4) {
      Alert.alert('Error', 'Ingresa el código enviado a tu correo');
      return;
    }
    setStep(3);
  };

  // Verificar OTP y actualizar contraseña en el mismo paso para evitar redireccion automatica
  const handleSavePassword = async () => {
    if (newPassword.length < 8) {
      Alert.alert('Error', 'La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>_\-\\\/\[\]]/.test(newPassword)) {
      Alert.alert('Error', 'La contraseña debe contener al menos un carácter especial');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }
    setLoading(true);
    
    // Pausar el listener de auth para que AuthContext no nos redirija al Dashboard
    // al momento de verificar el OTP (que crea una sesion)
    setPauseAuthListener(true);
    
    try {
      // Verificar OTP y crear sesion
      const { error: otpError } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: inputCode.trim(),
        type: 'email',
      });
      if (otpError) {
        Alert.alert('Error', 'Código inválido o expirado. Regresa y solicita uno nuevo.');
        setPauseAuthListener(false);
        setLoading(false);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) {
        Alert.alert('Error', updateError.message);
      } else {
        await supabase.auth.signOut();
        // Limpiamos los campos
        setNewPassword('');
        setConfirmPassword('');
        setInputCode('');
        
        // Redirigir directamente a la pantalla de Login
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }
    } catch (e: any) {
      Alert.alert('Error', 'No se pudo actualizar la contraseña');
    } finally {
      setPauseAuthListener(false);
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Boton volver */}
        <MaraiButton
          title="Volver"
          onPress={() => {
            if (step > 1) {
              setStep((prev) => (prev - 1) as 1 | 2 | 3);
            } else {
              navigation.goBack();
            }
          }}
          variant="secondary"
          style={styles.backButton}
        />

        {/* Paso 1: Correo electronico */}
        {step === 1 && (
          <MaraiCard style={styles.card}>
            <Text style={styles.title}>Recuperar acceso</Text>
            <Text style={styles.subtitle}>
              Ingresa tu correo registrado para recibir un código de verificación.
            </Text>

            <MaraiInput
              label="Correo electrónico"
              placeholder="example@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <MaraiButton
              title="Enviar código al correo"
              onPress={handleSendCode}
              loading={loading}
            />
          </MaraiCard>
        )}

        {/* Paso 2: Validacion de codigo */}
        {step === 2 && (
          <MaraiCard style={styles.card}>
            <Text style={styles.title}>Verificar código</Text>
            <Text style={styles.subtitle}>
              Ingresa el código de verificación enviado a {email}
            </Text>

            <MaraiInput
              label="Código de verificación"
              placeholder="123456"
              value={inputCode}
              onChangeText={setInputCode}
              keyboardType="number-pad"
            />

            <MaraiButton
              title="Verificar código"
              onPress={handleVerifyCode}
              loading={loading}
            />

            <MaraiButton
              title="Reenviar código"
              onPress={handleSendCode}
              variant="secondary"
              style={{ marginTop: Theme.spacing.sm }}
            />
          </MaraiCard>
        )}

        {/* Paso 3: Nueva contraseña */}
        {step === 3 && (
          <MaraiCard style={styles.card}>
            <Text style={styles.title}>Nueva contraseña</Text>
            <Text style={styles.subtitle}>
              Crea tu nueva clave de acceso
            </Text>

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

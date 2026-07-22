// ============================================================
// LoginScreen — Pantalla de inicio de sesión de MARAI
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiInput } from '../../components/common/MaraiInput';
import { MaraiCard } from '../../components/common/MaraiCard';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
};

const { width } = Dimensions.get('window');

/**
 * Pantalla de inicio de sesion (Login) de MARAI.
 * Proporciona un formulario con correo electronico y contrasenia con validaciones locales,
 * opciones de inicio de sesion externo (OAuth Google y Apple) y acceso por biometria.
 */
export default function LoginScreen({ navigation }: Props) {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '' });

  const validate = () => {
    const newErrors = { email: '', password: '' };
    if (!email) newErrors.email = 'El correo es requerido';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Correo inválido';
    if (!password) newErrors.password = 'La contraseña es requerida';
    else if (password.length < 6) newErrors.password = 'Mínimo 6 caracteres';
    setErrors(newErrors);
    return !newErrors.email && !newErrors.password;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    try {
      await login(email, password);
    } catch {
      Alert.alert('Error', 'Credenciales incorrectas. Intenta de nuevo.');
    }
  };

  // TODO: Conectar con OAuth Google
  const handleGoogleLogin = () => {
    Alert.alert('Próximamente', 'Login con Google se conectará al backend.');
  };

  // TODO: Conectar con OAuth Apple
  const handleAppleLogin = () => {
    Alert.alert('Próximamente', 'Login con Apple se conectará al backend.');
  };

  // TODO: Conectar con biometría
  const handleBiometric = () => {
    Alert.alert('Próximamente', 'Huella/FaceID disponible tras primer login.');
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Botón volver */}
        <MaraiButton
          title="← Volver"
          onPress={() => navigation.goBack()}
          variant="secondary"
          style={styles.backButton}
        />

        {/* Ilustración de Login */}
        <Image
          source={require('../../../assets/images/login.png')}
          style={styles.illustration}
          resizeMode="contain"
        />

        {/* Card del formulario */}
        <MaraiCard style={styles.formCard}>
          <MaraiInput
            label="Correo electrónico"
            placeholder="example@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email}
          />

          <MaraiInput
            label="Contraseña"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            isPassword
            error={errors.password}
          />

          <TouchableOpacity
            onPress={() => navigation.navigate('ForgotPassword')}
            style={styles.forgotContainer}
          >
            <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>

          <View style={styles.buttonSpacing} />

          <MaraiButton
            title="Iniciar Sesión"
            onPress={handleLogin}
            loading={isLoading}
          />
        </MaraiCard>

        {/* Divisor */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>o continúa con</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* OAuth buttons */}
        <View style={styles.oauthRow}>
          <TouchableOpacity
            style={styles.oauthButton}
            onPress={handleGoogleLogin}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-google" size={24} color={Colors.primaryDark} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.oauthButton}
            onPress={handleAppleLogin}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-apple" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Biometría */}
        <TouchableOpacity onPress={handleBiometric} style={styles.biometricContainer}>
          <Text style={styles.biometricText}>Huella / FaceID (tras 1er login)</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxl,
  },
  backButton: {
    alignSelf: 'stretch',
    marginBottom: Theme.spacing.md,
  },
  illustration: {
    width: width * 0.75,
    height: (width * 0.75) * (251 / 323),
    alignSelf: 'center',
    marginBottom: Theme.spacing.md,
  },
  formCard: {
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
  },
  forgotContainer: {
    alignSelf: 'center',
    marginTop: Theme.spacing.xs,
    marginBottom: Theme.spacing.sm,
  },
  forgotText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.primaryDark,
    textDecorationLine: 'underline',
  },
  buttonSpacing: {
    height: Theme.spacing.sm,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
  },
  oauthRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
  },
  oauthButton: {
    width: 54,
    height: 54,
    borderRadius: Theme.radius.md,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Theme.shadow.sm,
  },
  biometricContainer: {
    alignItems: 'center',
    marginTop: Theme.spacing.sm,
  },
  biometricText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.primaryDark,
    textDecorationLine: 'underline',
  },
});

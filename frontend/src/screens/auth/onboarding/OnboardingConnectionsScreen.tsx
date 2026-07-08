// ============================================================
// OnboardingConnectionsScreen — Paso 3/3: Conectar fuentes de datos
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../../navigation/AuthNavigator';
import { MaraiHeaderStrip } from '../../../components/common/MaraiHeader';
import { MaraiButton } from '../../../components/common/MaraiButton';
import { MaraiCard } from '../../../components/common/MaraiCard';
import { useAuth } from '../../../context/AuthContext';
import { Colors } from '../../../constants/colors';
import { Theme } from '../../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'OnboardingConnections'>;
  route: RouteProp<AuthStackParamList, 'OnboardingConnections'>;
};

// Componente de progreso de pasos rediseñado
const StepIndicator = ({ currentStep }: { currentStep: number }) => (
  <View style={stepStyles.container}>
    {[1, 2, 3].map((step) => (
      <View
        key={step}
        style={[
          stepStyles.dot,
          step === currentStep ? stepStyles.dotActive : stepStyles.dotInactive,
        ] as any}
      />
    ))}
  </View>
);

const stepStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  dot: {
    width: 60,
    height: 8,
    borderRadius: Theme.radius.full,
  },
  dotActive: {
    backgroundColor: '#1D9E75', // Teal oscuro activo
  },
  dotInactive: {
    backgroundColor: '#BCCDC8', // Gris inactivo
  },
}) as any;

const API_SOURCES = [
  { key: 'health', label: 'Health (sueño, pasos FC)' },
  { key: 'maps', label: 'Waze/Maps (tráfico)' },
  { key: 'calendar', label: 'Google Calendar (eventos)' },
  { key: 'screentime', label: 'Screen Time' },
];

/**
 * Pantalla del paso 3 de onboarding en MARAI.
 * Permite al usuario conectar fuentes externas de datos de salud y habitos (HealthKit, Google Calendar, Waze, etc.)
 * y finaliza el proceso de registro solicitando la aceptacion de terminos y condiciones.
 */
export default function OnboardingConnectionsScreen({ navigation, route }: Props) {
  const { register, isLoading } = useAuth();
  const [connectedApis, setConnectedApis] = useState<string[]>([]);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const formData = route.params;

  const toggleApi = (key: string) => {
    setConnectedApis((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // TODO: Conectar con backend Node.js - endpoint POST /auth/register
  const handleStart = async () => {
    if (!termsAccepted) {
      Alert.alert('Términos', 'Debes aceptar los términos y condiciones para continuar.');
      return;
    }
    try {
      await register({
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        password: formData.password || '',
        fechaNacimiento: formData.fechaNacimiento,
      });
    } catch {
      Alert.alert('Error', 'No se pudo crear la cuenta. Intenta de nuevo.');
    }
  };

  const handleSkip = () => {
    Alert.alert(
      'Modo estimación',
      'Sin APIs conectadas, Marai estimará tus datos. Puedes conectarlas después en tu perfil.',
      [{ text: 'Continuar', onPress: handleStart }]
    );
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Navegación superior */}
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backCircle}>
            <Ionicons name="arrow-back" size={20} color="#1D9E75" />
          </TouchableOpacity>
          <StepIndicator currentStep={3} />
        </View>

        <MaraiCard style={styles.card}>
          <Text style={styles.title}>Conecta tus fuentes</Text>
          <Text style={styles.subtitle}>
            Marai necesita estos datos para funcionar
          </Text>

          {API_SOURCES.map((api) => {
            const isConnected = connectedApis.includes(api.key);
            return (
              <TouchableOpacity
                key={api.key}
                style={[styles.apiRow, isConnected && styles.apiRowSelected]}
                onPress={() => toggleApi(api.key)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isConnected ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={isConnected ? '#1D9E75' : '#8A827B'}
                />
                <Text style={styles.apiLabel}>{api.label}</Text>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity onPress={handleSkip} style={styles.skipContainer}>
            <Text style={styles.skipText}>Puedes omitir → modo estimación</Text>
          </TouchableOpacity>

          <View style={styles.buttonSpacing} />
          <MaraiButton
            title="¡Empezar con Marai!"
            onPress={handleStart}
            loading={isLoading}
            variant="primary"
          />
        </MaraiCard>

        {/* Términos y condiciones */}
        <TouchableOpacity
          style={styles.termsRow}
          onPress={() => setTermsAccepted(!termsAccepted)}
          activeOpacity={0.8}
        >
          <Ionicons
            name={termsAccepted ? 'checkbox' : 'square-outline'}
            size={24}
            color="#534AB7"
          />
          <Text style={styles.termsText}>Acepto términos y condiciones</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E6E5EC', // Gris-lavanda suave
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.xxl,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', // Centra el indicador horizontalmente
    position: 'relative',
    minHeight: 44,
    marginBottom: Theme.spacing.lg,
    marginTop: Theme.spacing.sm,
  },
  backCircle: {
    position: 'absolute',
    left: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#B3DAD0',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  card: {
    backgroundColor: '#CCE3DC', // Tarjeta verde pastel
    borderRadius: 32,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    borderWidth: 0,
    elevation: 0,
    shadowColor: 'transparent',
    shadowOpacity: 0,
  },
  title: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.xl,
    color: '#534AB7', // Púrpura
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
  apiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5E4EB', // Fila color lavanda
    borderRadius: Theme.radius.full,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.sm,
    gap: Theme.spacing.sm,
  },
  apiRowSelected: {
    backgroundColor: '#B3DAD0', // Seleccionado: verde claro
  },
  apiLabel: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
  },
  skipContainer: {
    alignItems: 'center',
    marginTop: Theme.spacing.md,
  },
  skipText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: '#534AB7', // Enlace púrpura
    textDecorationLine: 'underline',
  },
  buttonSpacing: {
    height: Theme.spacing.lg,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
  },
  termsText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
}) as any;

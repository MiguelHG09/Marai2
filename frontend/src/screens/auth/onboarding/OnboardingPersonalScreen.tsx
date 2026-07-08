// ============================================================
// OnboardingPersonalScreen — Paso 1/3: Datos Personales
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../../navigation/AuthNavigator';
import { MaraiHeaderStrip } from '../../../components/common/MaraiHeader';
import { MaraiButton } from '../../../components/common/MaraiButton';
import { MaraiInput } from '../../../components/common/MaraiInput';
import { MaraiCard } from '../../../components/common/MaraiCard';
import { Colors } from '../../../constants/colors';
import { Theme } from '../../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'OnboardingPersonal'>;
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
});

/**
 * Pantalla del paso 1 de onboarding para nuevos usuarios en MARAI.
 * Solicita los datos personales basicos: nombre, apellido, fecha de nacimiento y correo electronico.
 */
export default function OnboardingPersonalScreen({ navigation }: Props) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({
    nombre: '', apellido: '', fechaNacimiento: '', email: '',
  });

  const validate = () => {
    const e = { nombre: '', apellido: '', fechaNacimiento: '', email: '' };
    if (!nombre.trim()) e.nombre = 'Requerido';
    if (!apellido.trim()) e.apellido = 'Requerido';
    if (!fechaNacimiento) e.fechaNacimiento = 'Requerido';
    if (!email || !/\S+@\S+\.\S+/.test(email)) e.email = 'Correo inválido';
    setErrors(e);
    return !Object.values(e).some(Boolean);
  };

  const handleNext = () => {
    if (!validate()) return;
    navigation.navigate('OnboardingHealth', { nombre, apellido, email, fechaNacimiento });
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Navegación superior */}
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backCircle}>
            <Ionicons name="arrow-back" size={20} color="#1D9E75" />
          </TouchableOpacity>
          <StepIndicator currentStep={1} />
        </View>

        <MaraiCard style={styles.card}>
          {/* Banner de Cabecera */}
          <View style={styles.cardHeaderBanner}>
            <Text style={styles.cardHeaderTitle}>Datos Personales</Text>
          </View>

          <MaraiInput
            label="Nombre"
            placeholder=""
            value={nombre}
            onChangeText={setNombre}
            autoCapitalize="words"
            error={errors.nombre}
            inputStyle={styles.inputStyle}
            focusedBorderColor="#7F77DD"
          />
          <MaraiInput
            label="Apellido"
            placeholder=""
            value={apellido}
            onChangeText={setApellido}
            autoCapitalize="words"
            error={errors.apellido}
            inputStyle={styles.inputStyle}
            focusedBorderColor="#7F77DD"
          />
          <MaraiInput
            label="Fecha de Nacimiento"
            placeholder="MM/DD/YYYY"
            value={fechaNacimiento}
            onChangeText={setFechaNacimiento}
            keyboardType="numeric"
            error={errors.fechaNacimiento}
            inputStyle={styles.inputStyle}
            focusedBorderColor="#7F77DD"
            rightIcon={<Ionicons name="calendar-outline" size={20} color="#7B746E" />}
          />
          <MaraiInput
            label="Correo electrónico"
            placeholder="example@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            inputStyle={styles.inputStyle}
            focusedBorderColor="#7F77DD"
          />

          <View style={styles.buttonSpacing} />
          <MaraiButton title="Siguiente →" onPress={handleNext} variant="primary" />
        </MaraiCard>

        <TouchableOpacity style={styles.autoFillContainer}>
          <Text style={styles.autoFillText}>Auto-llenado si usaste OAuth</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E6E5EC', // Fondo gris-lavanda suave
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
    backgroundColor: '#B3DAD0', // Círculo verde claro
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
  cardHeaderBanner: {
    backgroundColor: '#B5DAD0', // Banner más oscuro
    borderRadius: 16,
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
    marginBottom: Theme.spacing.lg,
  },
  cardHeaderTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: '#534AB7', // Texto púrpura
  },
  inputStyle: {
    backgroundColor: '#E5E4EB', // Campo de texto color lavanda claro
    borderWidth: 0,
    borderRadius: Theme.radius.md,
    elevation: 0,
    shadowColor: 'transparent',
  },
  buttonSpacing: {
    height: Theme.spacing.md,
  },
  autoFillContainer: {
    alignItems: 'center',
    marginTop: Theme.spacing.sm,
  },
  autoFillText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: '#534AB7', // Enlace púrpura
    textDecorationLine: 'underline',
  },
});

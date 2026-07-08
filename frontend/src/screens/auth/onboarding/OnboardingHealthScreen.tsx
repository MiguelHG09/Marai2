// ============================================================
// OnboardingHealthScreen — Paso 2/3: Salud y Rutinas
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
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../../navigation/AuthNavigator';
import { MaraiHeaderStrip } from '../../../components/common/MaraiHeader';
import { MaraiButton } from '../../../components/common/MaraiButton';
import { MaraiCard } from '../../../components/common/MaraiCard';
import { Colors } from '../../../constants/colors';
import { Theme } from '../../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'OnboardingHealth'>;
  route: RouteProp<AuthStackParamList, 'OnboardingHealth'>;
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

// Medicaciones predefinidas (datos quemados para onboarding)
const DEFAULT_MEDICATIONS = ['Metformina', 'Salbutamol'];

// Rutinas habituales (datos quemados)
const ROUTINES = [
  'Hago ejercicio regularmente',
  'Trabajo desde casa',
  'Horario nocturno',
  'Tengo hijos/Dependientes',
  'Estudio y trabajo al mismo tiempo',
  'Meditación o mindfulness',
  'Viajo frecuentemente',
];

/**
 * Pantalla del paso 2 de onboarding en MARAI.
 * Recopila informacion sobre las medicaciones actuales del usuario y su rutina diaria
 * para adaptar el comportamiento de la mascota virtual.
 */
export default function OnboardingHealthScreen({ navigation, route }: Props) {
  const prevData = route.params;

  const [medications, setMedications] = useState<string[]>(DEFAULT_MEDICATIONS);
  const [selectedRoutines, setSelectedRoutines] = useState<string[]>([]);

  const toggleRoutine = (routine: string) => {
    setSelectedRoutines((prev) =>
      prev.includes(routine) ? prev.filter((r) => r !== routine) : [...prev, routine]
    );
  };

  const handleNext = () => {
    navigation.navigate('OnboardingConnections', {
      ...prevData,
      medications,
      routines: selectedRoutines,
    });
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Navegación superior */}
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backCircle}>
            <Ionicons name="arrow-back" size={20} color="#1D9E75" />
          </TouchableOpacity>
          <StepIndicator currentStep={2} />
        </View>

        <MaraiCard style={styles.card}>
          {/* Medicación */}
          <Text style={styles.sectionTitle}>Medicación</Text>
          {medications.map((med, index) => (
            <View key={index} style={styles.medicationRow}>
              <Ionicons name="square-outline" size={20} color="#534AB7" />
              <Text style={styles.medicationText}>{med}</Text>
            </View>
          ))}
          <TouchableOpacity style={styles.addButton}>
            <Text style={styles.addButtonText}>⊕ Agregar nueva</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.sectionDivider} />

          {/* Rutinas */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>Selección Rápida</Text>
          </View>
          <Text style={styles.routineQuestion}>
            ¿Cuál es tu rutina habitual?{'\n'}(selecciona todos los que apliquen)
          </Text>

          <View style={styles.routinesGrid}>
            {ROUTINES.map((routine) => {
              const isSelected = selectedRoutines.includes(routine);
              return (
                <TouchableOpacity
                  key={routine}
                  onPress={() => toggleRoutine(routine)}
                  style={[styles.routineRow, isSelected && styles.routineRowSelected]}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isSelected ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={isSelected ? '#FFFFFF' : '#534AB7'}
                  />
                  <Text style={[styles.routineText, isSelected && styles.routineTextSelected]}>
                    {routine}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.buttonSpacing} />
          <MaraiButton title="Siguiente →" onPress={handleNext} variant="primary" />
        </MaraiCard>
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
  sectionTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: '#534AB7', // Título púrpura
    marginBottom: Theme.spacing.md,
  },
  medicationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5E4EB', // Fila color lavanda
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
    gap: Theme.spacing.sm,
  },
  medicationText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Theme.spacing.xs,
  },
  addButtonText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: '#534AB7', // Enlace púrpura
  },
  sectionDivider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    marginVertical: Theme.spacing.lg,
  },
  sectionHeader: {
    marginBottom: Theme.spacing.xs,
  },
  sectionHeaderText: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: '#534AB7',
  },
  routineQuestion: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Theme.spacing.md,
  },
  routinesGrid: {
    gap: Theme.spacing.sm,
  },
  routineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5E4EB', // Fila color lavanda
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  routineRowSelected: {
    backgroundColor: '#1D9E75', // Fondo verde oscuro activo
  },
  routineText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
    flex: 1,
  },
  routineTextSelected: {
    color: Colors.white,
  },
  buttonSpacing: {
    height: Theme.spacing.lg,
  },
}) as any;

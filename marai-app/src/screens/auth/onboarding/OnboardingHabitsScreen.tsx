// ============================================================
// OnboardingHabitsScreen — Paso 3/4: Inicialización IA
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
  navigation: NativeStackNavigationProp<AuthStackParamList, 'OnboardingHabits'>;
  route: RouteProp<AuthStackParamList, 'OnboardingHabits'>;
};

const StepIndicator = ({ currentStep }: { currentStep: number }) => (
  <View style={stepStyles.container}>
    {[1, 2, 3, 4].map((step) => (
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
  container: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dot: { width: 45, height: 8, borderRadius: Theme.radius.full },
  dotActive: { backgroundColor: '#1D9E75' },
  dotInactive: { backgroundColor: '#BCCDC8' },
});

type QuestionDef = {
  id: keyof Exclude<AuthStackParamList['OnboardingConnections']['habitos'], undefined>;
  title: string;
  options: { label: string; value: number }[];
};

const QUESTIONS: QuestionDef[] = [
  {
    id: 'alimentacion',
    title: '¿Cómo consideras tu alimentación actual?',
    options: [
      { label: 'Poco saludable (comida rápida frecuente)', value: 1 },
      { label: 'Balanceada (mezcla de todo)', value: 2 },
      { label: 'Muy saludable (rica en nutrientes)', value: 3 },
    ],
  },
  {
    id: 'actividadFisica',
    title: '¿Con qué frecuencia realizas actividad física?',
    options: [
      { label: 'Sedentario (casi nada)', value: 1 },
      { label: 'Moderada (1-2 veces por semana)', value: 2 },
      { label: 'Activa (3 o más veces por semana)', value: 3 },
    ],
  },
  {
    id: 'entornoLaboral',
    title: '¿Cómo describirías tu entorno laboral?',
    options: [
      { label: 'Muy estresante o tóxico', value: 1 },
      { label: 'Regular, con picos de estrés', value: 2 },
      { label: 'Tranquilo y colaborativo (o no trabajo)', value: 3 },
    ],
  },
  {
    id: 'academico',
    title: '¿Cuál es tu carga académica o de estudios?',
    options: [
      { label: 'Alta y demandante', value: 1 },
      { label: 'Moderada o intermitente', value: 2 },
      { label: 'Baja (o no estudio actualmente)', value: 3 },
    ],
  },
  {
    id: 'estres',
    title: '¿Cuál es tu nivel general de estrés actual?',
    options: [
      { label: 'Muy alto', value: 1 },
      { label: 'Moderado', value: 2 },
      { label: 'Bajo o controlado', value: 3 },
    ],
  }
];

export default function OnboardingHabitsScreen({ navigation, route }: Props) {
  const prevData = route.params;

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [errorMsg, setErrorMsg] = useState('');

  const selectOption = (questionId: string, value: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    setErrorMsg('');
  };

  const handleNext = () => {
    // Validar que todas las preguntas fueron respondidas
    if (Object.keys(answers).length < QUESTIONS.length) {
      setErrorMsg('Por favor responde a todas las preguntas para continuar.');
      return;
    }

    navigation.navigate('OnboardingConnections', {
      ...prevData,
      enfermedades: prevData.enfermedades,
      discapacidades: prevData.discapacidades,
      medicamentos: prevData.medicamentos,
      region: prevData.region,
      habitos: {
        alimentacion: answers['alimentacion'],
        actividadFisica: answers['actividadFisica'],
        entornoLaboral: answers['entornoLaboral'],
        academico: answers['academico'],
        estres: answers['estres'],
      }
    });
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backCircle}>
            <Ionicons name="arrow-back" size={20} color="#1D9E75" />
          </TouchableOpacity>
          <StepIndicator currentStep={3} />
        </View>

        <MaraiCard style={styles.card}>
          <View style={styles.cardHeaderBanner}>
            <Text style={styles.cardHeaderTitle}>Test de Hábitos (IA)</Text>
          </View>
          <Text style={styles.subtitle}>
            Respuestas para personalizar las recomendaciones de nuestra IA a tu estilo de vida.
          </Text>

          {QUESTIONS.map((q) => (
            <View key={q.id} style={styles.questionContainer}>
              <Text style={styles.questionTitle}>{q.title}</Text>
              <View style={styles.optionsList}>
                {q.options.map((opt) => {
                  const isSelected = answers[q.id] === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                      onPress={() => selectOption(q.id, opt.value)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                        size={20}
                        color={isSelected ? '#FFFFFF' : '#534AB7'}
                      />
                      <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          <View style={styles.buttonSpacing} />
          <MaraiButton title="Siguiente →" onPress={handleNext} variant="primary" />
        </MaraiCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E6E5EC' },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.xxl,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
    backgroundColor: '#CCE3DC',
    borderRadius: 32,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    borderWidth: 0,
    elevation: 0,
  },
  cardHeaderBanner: {
    backgroundColor: '#B5DAD0',
    borderRadius: 16,
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
    marginBottom: Theme.spacing.md,
  },
  cardHeaderTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: '#534AB7',
  },
  subtitle: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Theme.spacing.lg,
  },
  questionContainer: {
    marginBottom: Theme.spacing.lg,
  },
  questionTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.sm,
    color: '#534AB7',
    marginBottom: Theme.spacing.sm,
  },
  optionsList: { gap: 8 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5E4EB',
    borderRadius: Theme.radius.md,
    padding: 12,
    gap: 12,
  },
  optionRowSelected: { backgroundColor: '#1D9E75' },
  optionText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.xs,
    color: Colors.textPrimary,
    flex: 1,
  },
  optionTextSelected: { color: Colors.white },
  errorText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.danger,
    textAlign: 'center',
    marginTop: Theme.spacing.md,
  },
  buttonSpacing: { height: Theme.spacing.sm },
});

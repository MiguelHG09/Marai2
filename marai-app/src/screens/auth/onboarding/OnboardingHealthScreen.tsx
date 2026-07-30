// ============================================================
// OnboardingHealthScreen — Paso 2/4: Sensibilidad (S)
// ============================================================
import React, { useState, useEffect } from 'react';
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
import { supabase } from '../../../supabase';
import { MaraiHeaderStrip } from '../../../components/common/MaraiHeader';
import { MaraiButton } from '../../../components/common/MaraiButton';
import { MaraiCard } from '../../../components/common/MaraiCard';
import { Colors } from '../../../constants/colors';
import { Theme } from '../../../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'OnboardingHealth'>;
  route: RouteProp<AuthStackParamList, 'OnboardingHealth'>;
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

// Las listas se obtendrán dinámicamente de Supabase

export default function OnboardingHealthScreen({ navigation, route }: Props) {
  const prevData = route.params;

  const [enfermedadesList, setEnfermedadesList] = useState<string[]>(['Ninguna']);
  const [discapacidadesList, setDiscapacidadesList] = useState<string[]>(['Ninguna']);
  const [medicamentosList, setMedicamentosList] = useState<string[]>(['Ninguno']);

  const [selectedEnfermedades, setSelectedEnfermedades] = useState<string[]>([]);
  const [selectedDiscapacidades, setSelectedDiscapacidades] = useState<string[]>([]);
  const [selectedMedicamentos, setSelectedMedicamentos] = useState<string[]>([]);

  useEffect(() => {
    const fetchCatalogs = async () => {
      try {
        const { data: disData } = await supabase.schema('master_data').from('master_diseases').select('name').order('name');
        if (disData) setEnfermedadesList(['Ninguna', ...disData.map(d => d.name)]);

        const { data: discData } = await supabase.schema('master_data').from('master_disabilities').select('name').order('name');
        if (discData) setDiscapacidadesList(['Ninguna', ...discData.map(d => d.name)]);

        const { data: medData } = await supabase.schema('master_data').from('master_medications').select('name').order('name');
        if (medData) setMedicamentosList(['Ninguno', ...medData.map(d => d.name)]);
      } catch (err) {
        console.error('Error fetching catalogs:', err);
      }
    };
    fetchCatalogs();
  }, []);

  const toggleSelection = (
    item: string,
    selectedList: string[],
    setSelectedList: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    if (item === 'Ninguna' || item === 'Ninguno') {
      setSelectedList([item]);
      return;
    }
    setSelectedList(prev => {
      const filtered = prev.filter(i => i !== 'Ninguna' && i !== 'Ninguno');
      if (filtered.includes(item)) {
        return filtered.filter(i => i !== item);
      } else {
        return [...filtered, item];
      }
    });
  };

  const handleNext = () => {
    navigation.navigate('OnboardingHabits', {
      ...prevData,
      enfermedades: selectedEnfermedades.filter(i => i !== 'Ninguna'),
      discapacidades: selectedDiscapacidades.filter(i => i !== 'Ninguna'),
      medicamentos: selectedMedicamentos.filter(i => i !== 'Ninguno'),
      region: prevData.region,
    });
  };

  const renderSection = (
    title: string,
    options: string[],
    selected: string[],
    setSelected: React.Dispatch<React.SetStateAction<string[]>>
  ) => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.optionsGrid}>
        {options.map((opt) => {
          const isSelected = selected.includes(opt);
          return (
            <TouchableOpacity
              key={opt}
              style={[styles.optionRow, isSelected && styles.optionRowSelected]}
              onPress={() => toggleSelection(opt, selected, setSelected)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isSelected ? 'checkbox' : 'square-outline'}
                size={20}
                color={isSelected ? '#FFFFFF' : '#534AB7'}
              />
              <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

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
          <StepIndicator currentStep={2} />
        </View>

        <MaraiCard style={styles.card}>
          <View style={styles.cardHeaderBanner}>
            <Text style={styles.cardHeaderTitle}>Perfil de Sensibilidad</Text>
          </View>
          <Text style={styles.subtitle}>Selecciona los datos que apliquen (puedes elegir varios).</Text>

          {renderSection('Enfermedades', ENFERMEDADES, selectedEnfermedades, setSelectedEnfermedades)}
          <View style={styles.sectionDivider} />
          {renderSection('Discapacidades', DISCAPACIDADES, selectedDiscapacidades, setSelectedDiscapacidades)}
          <View style={styles.sectionDivider} />
          {renderSection('Medicamentos', MEDICAMENTOS, selectedMedicamentos, setSelectedMedicamentos)}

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
  sectionContainer: { marginBottom: Theme.spacing.sm },
  sectionTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: '#534AB7',
    marginBottom: Theme.spacing.md,
  },
  optionsGrid: { gap: 8 },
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
    fontSize: Theme.fontSize.sm,
    color: Colors.textPrimary,
    flex: 1,
  },
  optionTextSelected: { color: Colors.white },
  sectionDivider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    marginVertical: Theme.spacing.lg,
  },
  buttonSpacing: { height: Theme.spacing.lg },
});

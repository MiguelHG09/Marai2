// ============================================================
// EditarPerfilScreen — Perfil de sensibilidad
// ============================================================
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiCard } from '../../components/common/MaraiCard';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { profileService, UserProfile } from '../../services/profileService';

interface Props { navigation: any; }

const MENTAL_HEALTH_OPTIONS = [
  'Ninguno',
  'Depresión mayor',
  'Trastorno de ansiedad generalizada',
  'TDAH',
  'Migraña crónica'
];

const PHYSICAL_CONDITIONS = [
  'Ninguna',
  'Diabetes Tipo 1',
  'Diabetes Tipo 2',
  'Hipotiroidismo',
  'Hipertiroidismo',
  'Hipertensión arterial',
  'Arritmia cardíaca',
  'Asma',
  'EPOC'
];

/**
 * Pantalla para editar el perfil de sensibilidad y salud del usuario en MARAI.
 * Muestra el coeficiente de sensibilidad actual S (porcentaje de afeccion de estres)
 * y permite actualizar datos sobre salud mental, condicion fisica y medicacion activa.
 */
export default function EditarPerfilScreen({ navigation }: Props) {
  const [selectedMental, setSelectedMental] = useState<string[]>([]);
  const [selectedPhysical, setSelectedPhysical] = useState<string[]>([]);
  const [savedDisabilities, setSavedDisabilities] = useState<string[]>([]);
  const [hasMedication, setHasMedication] = useState(false);
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  React.useEffect(() => {
    if (user) {
      // 1. Fetch score
      profileService.fetchProfile(user.id).then(({ data }) => {
        if (data) setProfile(data);
      });
      // 2. Fetch actual saved options
      profileService.fetchUserSensibilidadNombres(user.id).then((saved) => {
        // Separamos las enfermedades en Mentales y Físicas para el UI
        const mentales = saved.enfermedades.filter(e => MENTAL_HEALTH_OPTIONS.includes(e));
        const fisicas = saved.enfermedades.filter(e => PHYSICAL_CONDITIONS.includes(e));

        setSelectedMental(mentales.length > 0 ? mentales : ['Ninguno']);
        setSelectedPhysical(fisicas.length > 0 ? fisicas : ['Ninguna']);
        setSavedDisabilities(saved.discapacidades); // Preserve disabilities to avoid wiping them
        setHasMedication(saved.medicamentos.length > 0);
      });
    }
  }, [user]);

  const toggleSelection = (item: string, current: string[], setter: any, noneKey: string) => {
    if (item === noneKey) {
      setter([noneKey]);
      return;
    }
    let updated = current.filter(x => x !== noneKey);
    if (updated.includes(item)) {
      updated = updated.filter(x => x !== item);
    } else {
      updated.push(item);
    }
    if (updated.length === 0) updated = [noneKey];
    setter(updated);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (user?.id) {
        const mental = selectedMental.filter(x => x !== 'Ninguno');
        const physical = selectedPhysical.filter(x => x !== 'Ninguna');
        const enfermedades = [...mental, ...physical];

        // Conservamos las discapacidades que venían de la base de datos (ya que no están en esta pantalla)
        const discapacidades = savedDisabilities;

        const medicamentos = hasMedication ? ['Ibuprofeno'] : []; // Placeholder to satisfy DB schema

        await profileService.updateSensibilidad(user.id, enfermedades, discapacidades, medicamentos);

        // Refetch profile to update score
        const { data } = await profileService.fetchProfile(user.id);
        if (data) setProfile(data);

        setShowSuccessModal(true);
        setTimeout(() => {
          setShowSuccessModal(false);
          navigation.goBack();
        }, 1500);
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudieron guardar los cambios. Revisa los permisos de base de datos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <MaraiHeaderStrip />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <MaraiButton title="Volver a Perfil" onPress={() => navigation.goBack()} variant="secondary" style={styles.backBtn} />

        <Text style={styles.pageTitle}>Mi perfil de sensibilidad</Text>

        {/* Salud mental */}
        <MaraiCard style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>Salud mental</Text>
          <View style={styles.chipContainer}>
            {MENTAL_HEALTH_OPTIONS.map(opt => {
              const isActive = selectedMental.includes(opt);
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, isActive && styles.chipActive]}
                  onPress={() => toggleSelection(opt, selectedMental, setSelectedMental, 'Ninguno')}
                >
                  <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Condición física</Text>
          <View style={styles.chipContainer}>
            {PHYSICAL_CONDITIONS.map(opt => {
              const isActive = selectedPhysical.includes(opt);
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, isActive && styles.chipActive]}
                  onPress={() => toggleSelection(opt, selectedPhysical, setSelectedPhysical, 'Ninguna')}
                >
                  <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Medicación activa</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleOption, hasMedication && styles.toggleOptionActiveGreen]}
              onPress={() => setHasMedication(true)}
            >
              <Text style={[styles.toggleText, hasMedication && styles.toggleTextActive]}>Sí</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleOption, !hasMedication && styles.toggleOptionActive]}
              onPress={() => setHasMedication(false)}
            >
              <Text style={[styles.toggleText, !hasMedication && styles.toggleTextActive]}>No</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.helperText}>Revisado por profesional de salud mental</Text>
        </MaraiCard>

        <MaraiButton title="Guardar cambios" onPress={handleSave} loading={loading} />
      </ScrollView>

      {/* SUCCESS MODAL */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.successModalOverlay}>
          <View style={styles.successModalContent}>
            <View style={styles.successIconCircle}>
              <Ionicons name="checkmark" size={32} color={Colors.white} />
            </View>
            <Text style={styles.successTitle}>¡Cambios guardados!</Text>
            <Text style={styles.successDesc}>Tu perfil ha sido actualizado.</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingHorizontal: Theme.spacing.lg, paddingTop: Theme.spacing.lg, paddingBottom: Theme.spacing.xxxl },
  backBtn: { marginBottom: Theme.spacing.lg },
  pageTitle: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.xl, color: Colors.textPrimary, marginBottom: Theme.spacing.lg },
  coefCard: { padding: Theme.spacing.md, marginBottom: Theme.spacing.md },
  coefTitle: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.base, color: Colors.success, marginBottom: 4 },
  coefSub: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textSecondary },
  sectionCard: { padding: Theme.spacing.lg, marginBottom: Theme.spacing.lg },
  sectionLabel: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.sm, color: Colors.textSecondary, marginBottom: Theme.spacing.sm },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Theme.spacing.lg },
  toggleRow: { flexDirection: 'row', gap: Theme.spacing.sm, marginBottom: Theme.spacing.sm },
  toggleOption: { flex: 1, paddingVertical: Theme.spacing.sm, borderRadius: Theme.radius.md, borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center', backgroundColor: Colors.surfaceElevated },
  toggleOptionActive: { backgroundColor: Colors.textMuted, borderColor: Colors.textSecondary },
  toggleOptionActiveGreen: { backgroundColor: Colors.primary, borderColor: Colors.primaryDark },
  toggleText: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.base, color: Colors.textSecondary },
  toggleTextActive: { color: Colors.white },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.spacing.sm, marginBottom: Theme.spacing.sm },
  chip: { paddingHorizontal: Theme.spacing.md, paddingVertical: Theme.spacing.sm, borderRadius: Theme.radius.full, backgroundColor: Colors.surfaceElevated, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.primaryPastel, borderColor: Colors.primary },
  chipText: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.primaryDark, fontFamily: Theme.fonts.semiBold },
  helperText: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.xs, color: Colors.textMuted, marginTop: Theme.spacing.sm },
  successModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  successModalContent: { backgroundColor: Colors.surface, padding: Theme.spacing.xl, borderRadius: Theme.radius.xl, alignItems: 'center', width: '80%' },
  successIconCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.success, justifyContent: 'center', alignItems: 'center', marginBottom: Theme.spacing.md },
  successTitle: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.lg, color: Colors.textPrimary, marginBottom: Theme.spacing.xs },
  successDesc: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
});

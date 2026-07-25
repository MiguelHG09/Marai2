// ============================================================
// EditarPerfilScreen — Perfil de sensibilidad
// ============================================================
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { MaraiHeaderStrip } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiCard } from '../../components/common/MaraiCard';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { profileService, UserProfile } from '../../services/profileService';

interface Props { navigation: any; }

const MENTAL_HEALTH_OPTIONS = ['Ansiedad', 'Depresión', 'TDAH', 'Estrés crónico', 'Trastorno del sueño', 'Ninguno'];
const PHYSICAL_CONDITIONS = ['Ninguna', 'Diabetes', 'Hipertensión', 'Asma', 'Hipotiroidismo', 'Otra'];

/**
 * Pantalla para editar el perfil de sensibilidad y salud del usuario en MARAI.
 * Muestra el coeficiente de sensibilidad actual S (porcentaje de afeccion de estres)
 * y permite actualizar datos sobre salud mental, condicion fisica y medicacion activa.
 */
export default function EditarPerfilScreen({ navigation }: Props) {
  const [selectedMental, setSelectedMental] = useState('Ansiedad');
  const [selectedPhysical, setSelectedPhysical] = useState('Ninguna');
  const [hasMedication, setHasMedication] = useState(false);
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  React.useEffect(() => {
    if (user) {
      profileService.fetchProfile(user.id).then(({ data }) => {
        if (data) setProfile(data);
      });
    }
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      if (user?.id) {
        const enfermedades = selectedMental !== 'Ninguno' ? [selectedMental] : [];
        const discapacidades = selectedPhysical !== 'Ninguna' ? [selectedPhysical] : [];
        const medicamentos = hasMedication ? ['Ibuprofeno'] : []; // Placeholder valid medication
        
        await profileService.updateSensibilidad(user.id, enfermedades, discapacidades, medicamentos);
        
        // Refetch profile to update score
        const { data } = await profileService.fetchProfile(user.id);
        if (data) setProfile(data);
        
        Alert.alert('✓ Cambios guardados', 'Tu perfil de sensibilidad fue actualizado en la base de datos.');
        navigation.goBack();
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
        <MaraiButton title="← Volver a Perfil" onPress={() => navigation.goBack()} variant="secondary" style={styles.backBtn} />

        <Text style={styles.pageTitle}>Mi perfil de sensibilidad</Text>

        {/* Coeficiente actual */}
        <MaraiCard variant="success" style={styles.coefCard}>
          <Text style={styles.coefTitle}>Coeficiente actual S = {profile?.base_sensitivity_score || '0'}</Text>
          <Text style={styles.coefSub}>Calculado en base a tus registros de salud</Text>
        </MaraiCard>

        {/* Salud mental */}
        <MaraiCard style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>Salud mental</Text>
          <View style={styles.selectBox}>
            <TouchableOpacity style={styles.selectRow} onPress={() => {}}>
              <Text style={styles.selectValue}>{selectedMental}</Text>
              <Text style={styles.selectArrow}>▼</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.addLink}>
            <Text style={styles.addLinkText}>Agregar otro</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Condición física</Text>
          <View style={styles.selectBox}>
            <TouchableOpacity style={styles.selectRow} onPress={() => {}}>
              <Text style={styles.selectValue}>{selectedPhysical}</Text>
              <Text style={styles.selectArrow}>▼</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Medicación activa</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleOption, !hasMedication && styles.toggleOptionActive]}
              onPress={() => setHasMedication(false)}
            >
              <Text style={[styles.toggleText, !hasMedication && styles.toggleTextActive]}>Sí</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleOption, hasMedication && styles.toggleOptionActiveGreen]}
              onPress={() => setHasMedication(true)}
            >
              <Text style={[styles.toggleText, hasMedication && styles.toggleTextActive]}>No ●</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.helperText}>Revisado por profesional de salud mental</Text>
        </MaraiCard>

        <MaraiButton title="Guardar cambios" onPress={handleSave} loading={loading} />
      </ScrollView>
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
  selectBox: { backgroundColor: Colors.surfaceElevated, borderRadius: Theme.radius.md, borderWidth: 1, borderColor: Colors.border, marginBottom: Theme.spacing.sm },
  selectRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Theme.spacing.md },
  selectValue: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.base, color: Colors.textPrimary },
  selectArrow: { color: Colors.textMuted },
  addLink: { marginBottom: Theme.spacing.md },
  addLinkText: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.sm, color: Colors.primary },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Theme.spacing.lg },
  toggleRow: { flexDirection: 'row', gap: Theme.spacing.sm, marginBottom: Theme.spacing.sm },
  toggleOption: { flex: 1, paddingVertical: Theme.spacing.sm, borderRadius: Theme.radius.md, borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center', backgroundColor: Colors.surfaceElevated },
  toggleOptionActive: { backgroundColor: Colors.surfaceElevated, borderColor: Colors.border },
  toggleOptionActiveGreen: { backgroundColor: Colors.primary, borderColor: Colors.primaryDark },
  toggleText: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.base, color: Colors.textSecondary },
  toggleTextActive: { color: Colors.white },
  helperText: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.xs, color: Colors.textMuted },
});

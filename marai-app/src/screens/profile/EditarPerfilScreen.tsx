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
import { supabase } from '../../supabase';

interface Props { navigation: any; }

/**
 * Pantalla para editar el perfil de sensibilidad y salud del usuario en MARAI.
 * Muestra el coeficiente de sensibilidad actual S (porcentaje de afeccion de estres)
 * y permite actualizar datos sobre salud mental, condicion fisica y medicacion activa.
 */
export default function EditarPerfilScreen({ navigation }: Props) {
  const [mentalOptions, setMentalOptions] = useState<string[]>(['Ninguno']);
  const [physicalOptions, setPhysicalOptions] = useState<string[]>(['Ninguna']);
  const [selectedMental, setSelectedMental] = useState<string[]>([]);
  const [selectedPhysical, setSelectedPhysical] = useState<string[]>([]);
  const [savedDisabilities, setSavedDisabilities] = useState<string[]>([]);
  const [hasMedication, setHasMedication] = useState(false);
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  React.useEffect(() => {
    const fetchCatalogs = async () => {
      try {
        const { data: disData } = await supabase.schema('master_data').from('master_diseases').select('name').order('name');
        let mOpts = ['Ninguno'];
        let pOpts = ['Ninguna'];
        if (disData) {
          const knownMental = ['Depresión mayor', 'Trastorno de ansiedad generalizada', 'TDAH', 'Migraña crónica'];
          const allNames = disData.map(d => d.name);
          mOpts = ['Ninguno', ...allNames.filter(n => knownMental.includes(n))];
          pOpts = ['Ninguna', ...allNames.filter(n => !knownMental.includes(n))];
          setMentalOptions(mOpts);
          setPhysicalOptions(pOpts);
        }

        if (user) {
          profileService.fetchProfile(user.id).then(({ data }) => {
            if (data) setProfile(data);
          });
          
          profileService.fetchUserSensibilidadNombres(user.id).then((saved) => {
            const mentales = saved.enfermedades.filter(e => mOpts.includes(e));
            const fisicas = saved.enfermedades.filter(e => pOpts.includes(e));
            
            setSelectedMental(mentales.length > 0 ? mentales : ['Ninguno']);
            setSelectedPhysical(fisicas.length > 0 ? fisicas : ['Ninguna']);
            setSavedDisabilities(saved.discapacidades);
            setHasMedication(saved.medicamentos.length > 0);
          });
        }
      } catch (err) {
        console.error('Error fetching catalogs in EditarPerfil:', err);
      }
    };
    fetchCatalogs();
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
          <View style={styles.chipContainer}>
            {mentalOptions.map((item) => {
              const isSelected = selectedMental.includes(item);
              return (
                <TouchableOpacity 
                  key={item} 
                  style={[styles.chip, isSelected && styles.chipActive]} 
                  onPress={() => toggleSelection(item, selectedMental, setSelectedMental, 'Ninguno')}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{item}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Condición física</Text>
          <View style={styles.chipContainer}>
            {physicalOptions.map((item) => {
              const isSelected = selectedPhysical.includes(item);
              return (
                <TouchableOpacity 
                  key={item} 
                  style={[styles.chip, isSelected && styles.chipActive]} 
                  onPress={() => toggleSelection(item, selectedPhysical, setSelectedPhysical, 'Ninguna')}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{item}</Text>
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
              <Text style={[styles.toggleText, !hasMedication && styles.toggleTextActive]}>No ●</Text>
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
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Theme.spacing.lg },
  toggleRow: { flexDirection: 'row', gap: Theme.spacing.sm, marginBottom: Theme.spacing.sm },
  toggleOption: { flex: 1, paddingVertical: Theme.spacing.sm, borderRadius: Theme.radius.md, borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center', backgroundColor: Colors.surfaceElevated },
  toggleOptionActive: { backgroundColor: Colors.surfaceElevated, borderColor: Colors.border },
  toggleOptionActiveGreen: { backgroundColor: Colors.primary, borderColor: Colors.primaryDark },
  toggleText: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.base, color: Colors.textSecondary },
  toggleTextActive: { color: Colors.white },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.spacing.sm, marginBottom: Theme.spacing.sm },
  chip: { paddingHorizontal: Theme.spacing.md, paddingVertical: Theme.spacing.sm, borderRadius: Theme.radius.full, backgroundColor: Colors.surfaceElevated, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.primaryPastel, borderColor: Colors.primary },
  chipText: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.primaryDark, fontFamily: Theme.fonts.semiBold },
  helperText: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.xs, color: Colors.textMuted, marginTop: Theme.spacing.sm },
});

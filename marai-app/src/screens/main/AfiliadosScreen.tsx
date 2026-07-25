// ============================================================
// AfiliadosScreen — Pantalla de servicios afiliados
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiHeader } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

// Categorías de servicios
const CATEGORIES = ['Yoga', 'Psicólogo', 'Nutrición', 'Gimnasio'];

import { partnersService } from '../../services/partnersService';

// Removed MOCK_SERVICES

/**
 * Pantalla de servicios y profesionales afiliados (AfiliadosScreen) en MARAI.
 * Permite buscar servicios cercanos, filtrar por categorias (Yoga, Psicologo, Nutricion, Gimnasio)
 * y ver ofertas exclusivas para los socios/partners del programa de bienestar.
 */
export default function AfiliadosScreen() {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const { data, error } = await partnersService.fetchPartners();
        if (error) throw error;
        
        if (data && data.length > 0) {
          // Map db data to UI structure
          const mapped = data.map((p: any) => ({
            id: p.user_id,
            nombre: p.commercial_name,
            distancia: 'Cercano',
            descuento: p.partner_tier === 'premium' ? 'Descuento Premium' : 'Socio Regular',
            tipo: p.business_category,
            isPartner: true,
            badge: 'Partner',
            badgeColor: Colors.partner,
            actionLabel: 'Ver oferta',
            actionVariant: 'partner' as const,
            icon: p.business_category === 'gym' ? 'barbell-outline' : 'business-outline'
          }));
          setServices(mapped);
        } else {
          setServices([]);
        }
      } catch (err) {
        console.error("Error cargando afiliados:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const filtered = services.filter((s) => {
    const matchSearch = s.nombre.toLowerCase().includes(searchText.toLowerCase());
    const matchCat = selectedCategory ? s.tipo.toLowerCase() === selectedCategory.toLowerCase() : true;
    return matchSearch && matchCat;
  });

  const handleAction = (service: any) => {
    Alert.alert(service.nombre, `${service.descuento}\n\nConectado al partner en Supabase!`);
  };

  return (
    <View style={styles.container}>
      <MaraiHeader />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Servicios cerca de ti</Text>

        {/* Buscador */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={Colors.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar servicios"
              placeholderTextColor={Colors.textMuted}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>
          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="options-outline" size={20} color={Colors.primaryDark} />
          </TouchableOpacity>
        </View>

        {/* Categorías */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                selectedCategory === cat && styles.categoryChipActive,
              ]}
              onPress={() =>
                setSelectedCategory(selectedCategory === cat ? null : cat)
              }
              activeOpacity={0.8}
            >
              <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Cards de servicios */}
        {loading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: Theme.spacing.xxxl }} />
        ) : filtered.length === 0 ? (
          <Text style={{ textAlign: 'center', color: Colors.textMuted, marginTop: Theme.spacing.xl }}>No se encontraron afiliados.</Text>
        ) : (
          filtered.map((service) => (
          <MaraiCard key={service.id} style={styles.serviceCard}>
            {/* Header del servicio */}
            <View style={styles.serviceHeader}>
              <View style={[styles.serviceIconBox, { backgroundColor: service.isPartner ? Colors.partnerLight : Colors.primaryPastel }]}>
                <Ionicons
                  name={service.icon as any}
                  size={24}
                  color={service.isPartner ? Colors.partner : Colors.primaryDark}
                />
              </View>
              <View style={styles.serviceInfo}>
                <Text style={[styles.serviceName, service.isPartner && { color: Colors.partner }]}>
                  {service.nombre}
                </Text>
                <Text style={styles.serviceDetails}>
                  {service.distancia} — {service.descuento}
                </Text>
              </View>
            </View>

            {/* Badge */}
            {service.badge && (
              <View style={[styles.badge, { backgroundColor: service.badgeColor! + '22', borderColor: service.badgeColor! }]}>
                <Text style={[styles.badgeText, { color: service.badgeColor! }]}>
                  {service.badge}
                </Text>
              </View>
            )}

            {/* Botón de acción */}
            <TouchableOpacity
              style={[
                styles.actionButton,
                service.isPartner ? styles.actionButtonPartner : styles.actionButtonPrimary,
              ]}
              onPress={() => handleAction(service)}
              activeOpacity={0.85}
            >
              <Text style={[styles.actionButtonText, !service.isPartner && { color: Colors.white }]}>
                {service.actionLabel}
              </Text>
            </TouchableOpacity>
          </MaraiCard>
        )))}

        {/* Ver más */}
        <TouchableOpacity style={styles.verMas}>
          <Text style={styles.verMasText}>Ver más resultados...</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: {
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.xxxl,
  },
  sectionTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
  },
  searchRow: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.full,
    paddingHorizontal: Theme.spacing.md,
    height: 44,
    ...Theme.shadow.sm,
  },
  searchIcon: { fontSize: 16, marginRight: Theme.spacing.sm },
  searchInput: {
    flex: 1,
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
  },
  filterButton: {
    width: 44, height: 44,
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadow.sm,
  },
  filterIcon: { fontSize: 18 },
  categoriesRow: {
    gap: Theme.spacing.sm,
    paddingBottom: Theme.spacing.md,
  },
  categoryChip: {
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.lg,
    borderRadius: Theme.radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  categoryChipActive: {
    backgroundColor: Colors.partner,
    borderColor: Colors.partnerDark,
  },
  categoryText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  categoryTextActive: { color: Colors.white },
  serviceCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  serviceHeader: {
    flexDirection: 'row',
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
    alignItems: 'flex-start',
  },
  serviceIconBox: {
    width: 52, height: 52,
    borderRadius: Theme.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceIcon: { fontSize: 26 },
  serviceInfo: { flex: 1 },
  serviceName: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  serviceDetails: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
    paddingHorizontal: Theme.spacing.sm,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    marginBottom: Theme.spacing.md,
  },
  badgeText: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.xs,
  },
  actionButton: {
    height: 44,
    borderRadius: Theme.radius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonPartner: { backgroundColor: Colors.partner },
  actionButtonPrimary: { backgroundColor: Colors.primary },
  actionButtonText: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: Colors.white,
  },
  verMas: {
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.lg,
    ...Theme.shadow.sm,
  },
  verMasText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
  },
});

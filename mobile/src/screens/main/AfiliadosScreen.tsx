//servicios afiliados
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiHeader } from '../../components/common/MaraiHeader';
import { MaraiButton } from '../../components/common/MaraiButton';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

// Ccategorias
const CATEGORIES = ['Yoga', 'Psicólogo', 'Nutrición', 'Gimnasio'];

import { partnersService } from '../../services/partnersService';
import { useAuth } from '../../context/AuthContext';



/**
 * Pantalla de servicios y profesionales afiliados (AfiliadosScreen) en MARAI.
*/
export default function AfiliadosScreen({ navigation }: any) {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const { user } = useAuth();

  React.useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const { data, error } = await partnersService.fetchPartners();
        if (error) throw error;

        if (data && data.length > 0) {
          // Mape de datos de supabase a la estructura de la UI
          const mapped = data.map((p: any) => {
            const offer = p.offers && p.offers.length > 0 ? p.offers[0] : null;
            return {
              id: p.user_id,
              service_id: offer ? offer.id : 'oferta-general-123',
              nombre: p.commercial_name,
              distancia: 'Cercano',
              descuento: offer ? offer.discount_description : (p.partner_tier === 'premium' ? 'Descuento Premium' : 'Socio Regular'),
              ofertaReal: offer ? offer.name : 'Beneficio General',
              tipo: p.business_category,
              isPartner: true,
              badge: 'Partner',
              badgeColor: Colors.partner,
              actionLabel: 'Ver oferta',
              actionVariant: 'partner' as const,
              icon: p.business_category === 'gym' ? 'barbell-outline' : 'business-outline'
            };
          });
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
    if (service.isPartner) {
      // Re-integrar la pantalla intermedia de selección de servicios
      navigation.navigate('PartnerServicios', { 
        partnerId: service.id, 
        partnerName: service.nombre 
      });
    } else {
      setSelectedOffer(service);
      setModalVisible(true);
    }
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


        {loading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: Theme.spacing.xxxl }} />
        ) : filtered.length === 0 ? (
          <Text style={{ textAlign: 'center', color: Colors.textMuted, marginTop: Theme.spacing.xl }}>No se encontraron afiliados.</Text>
        ) : (
          filtered.map((service) => (
            <MaraiCard key={service.id} style={styles.serviceCard}>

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


              {service.badge && (
                <View style={[styles.badge, { backgroundColor: service.badgeColor! + '22', borderColor: service.badgeColor! }]}>
                  <Text style={[styles.badgeText, { color: service.badgeColor! }]}>
                    {service.badge}
                  </Text>
                </View>
              )}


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


        <TouchableOpacity style={styles.verMas}>
          <Text style={styles.verMasText}>Ver más resultados...</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* MODAL DE OFERTA Y QR */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedOffer && (
              <>
                <Text style={styles.modalTitle}>{selectedOffer.nombre}</Text>
                <Text style={styles.modalSubtitle}>{selectedOffer.tipo} - {selectedOffer.distancia}</Text>

                <View style={styles.offerBox}>
                  <Text style={styles.offerTitle}>{selectedOffer.ofertaReal || 'Oferta Especial'}</Text>
                  <Text style={styles.offerDesc}>{selectedOffer.descuento}</Text>
                </View>

                <View style={styles.qrContainer}>
                  <QRCode
                    value={JSON.stringify({
                      userId: user?.id || 'guest',
                      partnerId: selectedOffer.id,
                      serviceId: selectedOffer.service_id,
                      timestamp: Date.now()
                    })}
                    size={200}
                    color={Colors.textPrimary}
                    backgroundColor="#ffffff"
                  />
                  <Text style={styles.qrHelperText}>Muestra este código en el establecimiento</Text>
                </View>

                <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
                  <Text style={styles.closeButtonText}>Cerrar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.spacing.md,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: Theme.spacing.lg,
    width: '100%',
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.xl,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    marginBottom: Theme.spacing.lg,
  },
  offerBox: {
    backgroundColor: Colors.primaryPastel,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.lg,
    width: '100%',
    alignItems: 'center',
    marginBottom: Theme.spacing.xl,
  },
  offerTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.md,
    color: Colors.primaryDark,
    marginBottom: 4,
    textAlign: 'center',
  },
  offerDesc: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.primary,
    textAlign: 'center',
  },
  qrContainer: {
    padding: Theme.spacing.lg,
    backgroundColor: '#ffffff',
    borderRadius: Theme.radius.xl,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    alignItems: 'center',
    marginBottom: Theme.spacing.xl,
  },
  qrHelperText: {
    fontFamily: Theme.fonts.regular,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: Theme.spacing.md,
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: Colors.textSecondary,
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.xl,
    borderRadius: Theme.radius.full,
  },
  closeButtonText: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.sm,
    color: '#ffffff',
  },
});

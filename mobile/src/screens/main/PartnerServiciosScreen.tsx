// ============================================================
// PartnerServiciosScreen — Servicios activos de un partner
// ============================================================
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { MaraiHeader } from '../../components/common/MaraiHeader';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiButton } from '../../components/common/MaraiButton';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { partnerServicesService } from '../../services/partnerServicesService';

interface PartnerServicioRow {
  id: number;
  name: string;
  description: string | null;
  base_price: number;
  discount_description: string | null;
}

interface Props {
  navigation: any;
  route: { params: { partnerId: string; partnerName: string } };
}

/**
 * Lista los servicios activos de un partner y permite navegar a la pantalla
 * de generación de QR para usar uno de ellos.
 */
export default function PartnerServiciosScreen({ navigation, route }: Props) {
  const { partnerId, partnerName } = route.params;
  const [servicios, setServicios] = useState<PartnerServicioRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServicios = async () => {
      setLoading(true);
      try {
        const { data, error } = await partnerServicesService.fetchServicesForPartner(partnerId);
        if (error) throw error;
        setServicios(data ?? []);
      } catch (err) {
        console.error('Error cargando servicios del partner:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchServicios();
  }, [partnerId]);

  return (
    <View style={styles.container}>
      <MaraiHeader title={partnerName} showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: Theme.spacing.xxxl }} />
        ) : servicios.length === 0 ? (
          <Text style={styles.emptyText}>Este negocio no tiene servicios activos por el momento.</Text>
        ) : (
          servicios.map((servicio) => (
            <MaraiCard key={servicio.id} style={styles.serviceCard}>
              <Text style={styles.serviceName}>{servicio.name}</Text>
              {servicio.description && <Text style={styles.serviceDescription}>{servicio.description}</Text>}
              <Text style={styles.servicePrice}>
                {servicio.discount_description ?? `L${servicio.base_price.toFixed(2)}`}
              </Text>

              <MaraiButton
                title="Usar servicio"
                variant="secondary"
                style={styles.useButton}
                onPress={() =>
                  navigation.navigate('UsarServicio', {
                    servicioId: servicio.id,
                    servicioNombre: servicio.name,
                  })
                }
              />
            </MaraiCard>
          ))
        )}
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
  emptyText: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.base,
    marginTop: Theme.spacing.xl,
  },
  serviceCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  serviceName: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  serviceDescription: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Theme.spacing.sm,
  },
  servicePrice: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.primaryDark,
    marginBottom: Theme.spacing.md,
  },
  useButton: {
    alignSelf: 'flex-start',
  },
});

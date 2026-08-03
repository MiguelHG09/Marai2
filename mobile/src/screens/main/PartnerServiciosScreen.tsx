//servicios activos de partner
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Modal, TouchableOpacity } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { MaraiHeader } from '../../components/common/MaraiHeader';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiButton } from '../../components/common/MaraiButton';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { partnerServicesService } from '../../services/partnerServicesService';
import { qrService } from '../../services/qrService';
import { useAuth } from '../../context/AuthContext';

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

// Calcula cuántos segundos faltan para que expire el código QR generado (usado en el countdown del modal).
function secondsUntil(isoDate: string): number {
  return Math.max(0, Math.floor((new Date(isoDate).getTime() - Date.now()) / 1000));
}

// Pantalla con el listado de servicios de un partner específico; genera el QR de un servicio con
// cuenta regresiva de expiración, igual que AfiliadosScreen pero para un solo negocio.
export default function PartnerServiciosScreen({ navigation, route }: Props) {
  const { partnerId, partnerName } = route.params;
  const [servicios, setServicios] = useState<PartnerServicioRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal y QR state
  const { user } = useAuth();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedService, setSelectedService] = useState<PartnerServicioRow | null>(null);
  
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [shortCode, setShortCode] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);

  // Carga los servicios activos del partner recibido por parámetro de navegación.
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

  // Cuenta regresiva de 1 segundo mientras el QR generado siga vigente.
  useEffect(() => {
    if (!qrToken || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [qrToken, secondsLeft]);

  // Pide al backend un QR/short_code nuevo para el servicio elegido y arranca su cuenta regresiva.
  const generarCodigo = async (servicio: PartnerServicioRow) => {
    setSelectedService(servicio);
    setQrToken(null);
    setShortCode(null);
    setSecondsLeft(0);
    setQrError(null);
    setQrLoading(true);
    setModalVisible(true);

    try {
      const response = await qrService.generarQr(servicio.id);
      setQrToken(response.qr_token);
      setShortCode(response.short_code);
      setSecondsLeft(secondsUntil(response.expires_at));
    } catch (err) {
      setQrError(err instanceof Error ? err.message : 'No se pudo generar el código QR.');
    } finally {
      setQrLoading(false);
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    setQrToken(null);
    setShortCode(null);
    setSecondsLeft(0);
  };

  const expired = qrToken !== null && secondsLeft <= 0;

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
                onPress={() => generarCodigo(servicio)}
              />
            </MaraiCard>
          ))
        )}
      </ScrollView>

      {/* MODAL DEL QR */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedService && (
              <>
                <Text style={styles.modalTitle}>{partnerName}</Text>
                <Text style={styles.modalSubtitle}>Servicio - Cercano</Text>

                <View style={styles.offerBox}>
                  <Text style={styles.offerTitle}>{selectedService.name}</Text>
                  <Text style={styles.offerDesc}>{selectedService.discount_description ?? `L${selectedService.base_price.toFixed(2)}`}</Text>
                </View>

                {qrLoading ? (
                  <View style={[styles.qrContainer, { padding: 40 }]}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={{ marginTop: 20, color: Colors.textMuted }}>Generando código...</Text>
                  </View>
                ) : qrError ? (
                  <View style={[styles.qrContainer, { padding: 40 }]}>
                    <Text style={{ color: Colors.danger, textAlign: 'center' }}>{qrError}</Text>
                  </View>
                ) : expired ? (
                  <View style={[styles.qrContainer, { padding: 40 }]}>
                    <Text style={{ color: Colors.textSecondary, textAlign: 'center' }}>Este código ha expirado.</Text>
                    <MaraiButton 
                      title="Generar otro" 
                      onPress={() => generarCodigo(selectedService)} 
                      style={{ marginTop: 20 }} 
                    />
                  </View>
                ) : qrToken ? (
                  <View style={styles.qrContainer}>
                    <QRCode
                      value={JSON.stringify({
                        userId: user?.id || 'guest',
                        partnerId: partnerId,
                        serviceId: selectedService.id,
                        qr_token: qrToken,
                        timestamp: Date.now()
                      })}
                      size={200}
                      color={Colors.textPrimary}
                      backgroundColor="#ffffff"
                    />
                    <Text style={{ fontFamily: Theme.fonts.bold, fontSize: 24, marginTop: 15, letterSpacing: 2, color: Colors.primary }}>
                      {shortCode}
                    </Text>
                    <Text style={styles.qrHelperText}>Muestra este código en el establecimiento</Text>
                  </View>
                ) : null}

                <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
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
  // Modal styles extraidos de AfiliadosScreen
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

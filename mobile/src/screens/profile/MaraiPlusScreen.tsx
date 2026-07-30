// ============================================================
// MaraiPlusScreen — Desbloquea Marai Plus
// ============================================================
import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, Dimensions, Alert, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiCard } from '../../components/common/MaraiCard';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

const { width } = Dimensions.get('window');
interface Props { navigation: any; }

const BENEFITS = [
  'Análisis predictivo avanzado',
  'Reportes mensuales y trimestrales',
  'Meditaciones y contenido exclusivo',
  'Personalización avanzada mascota',
];

/**
 * Pantalla promocional y de suscripcion para "Marai Plus" (MaraiPlusScreen).
 * Lista los beneficios exclusivos de la suscripcion premium, detalla el precio mensual
 * y proporciona los botones para iniciar la suscripcion a través de la App Store o continuar gratis.
 */
export default function MaraiPlusScreen({ navigation }: Props) {
  const { upgradePlan } = useAuth();
  const [loading, setLoading] = React.useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      await upgradePlan();
      Alert.alert(
        '¡Felicidades!',
        'Te has suscrito a Marai Plus exitosamente. Disfruta de todos los beneficios premium.',
        [{ text: 'Comenzar', onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      Alert.alert('Error', 'No se pudo procesar tu suscripción en este momento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={Colors.gradientPlus} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>
        <Image
          source={require('../../../assets/images/marai-optimo.png')}
          style={styles.mascot}
          resizeMode="contain"
        />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <MaraiCard variant="plus" style={styles.titleCard}>
          <Text style={styles.mainTitle}>Desbloquea Marai Plus</Text>
        </MaraiCard>

        {/* Beneficios */}
        {BENEFITS.map((benefit) => (
          <View key={benefit} style={styles.benefitRow}>
            <View style={styles.checkCircle}>
              <Text style={styles.checkIcon}>✓</Text>
            </View>
            <Text style={styles.benefitText}>{benefit}</Text>
          </View>
        ))}

        {/* Precio */}
        <View style={styles.priceSection}>
          <Text style={styles.price}>L 130 / mes</Text>
          <Text style={styles.priceSub}>Cancela cuando quieras</Text>
        </View>

        {/* Botones */}
        <MaraiButton
          title="Suscribirse - App Store"
          onPress={handleSubscribe}
          variant="plus"
          style={styles.subscribeBtn}
          loading={loading}
        />
        <MaraiButton
          title="Continuar gratis"
          onPress={() => navigation.goBack()}
          variant="outline"
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
  },
  closeBtn: {
    position: 'absolute',
    top: 50,
    right: Theme.spacing.lg,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: { color: Colors.white, fontSize: 16, fontFamily: Theme.fonts.bold },
  mascot: { width: width * 0.32, height: width * 0.32 },
  scrollContent: { paddingHorizontal: Theme.spacing.lg, paddingTop: Theme.spacing.lg, paddingBottom: Theme.spacing.xxxl },
  titleCard: { padding: Theme.spacing.lg, alignItems: 'center', marginBottom: Theme.spacing.lg },
  mainTitle: { fontFamily: Theme.fonts.extraBold, fontSize: Theme.fontSize.xl, color: Colors.plus, textAlign: 'center' },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
    ...Theme.shadow.sm,
  },
  checkCircle: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.plusLight,
    justifyContent: 'center', alignItems: 'center',
  },
  checkIcon: { color: Colors.plus, fontFamily: Theme.fonts.bold, fontSize: 14 },
  benefitText: { flex: 1, fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.base, color: Colors.textPrimary },
  priceSection: { alignItems: 'center', paddingVertical: Theme.spacing.xl },
  price: { fontFamily: Theme.fonts.extraBold, fontSize: Theme.fontSize['3xl'], color: Colors.textPrimary },
  priceSub: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textMuted, marginTop: 4 },
  subscribeBtn: { marginBottom: Theme.spacing.md },
});

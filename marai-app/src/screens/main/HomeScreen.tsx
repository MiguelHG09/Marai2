// ============================================================
// HomeScreen — Pantalla principal con estado de vibrancia
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiHeader } from '../../components/common/MaraiHeader';
import { VibeCheckModal } from '../../components/common/VibeCheckModal';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

const { width } = Dimensions.get('window');

// Datos mock del home (se reemplazarán con API)
const MOCK_HOME_DATA = {
  vibrancia: 87,
  maxVibrancia: 100,
  estado: 'Estado óptimo — sigue así',
  estadoColor: Colors.stateOptimo,
  calendario: { carga: 'baja' },
  trafico: { estado: 'Fluido' },
  recomendacion: {
    titulo: 'Respiración 2 minutos',
    descripcion: 'Reduce el estrés antes de tu reunión',
  },
};

const MOOD_OPTIONS = [
  { label: 'Estresado', image: require('../../../assets/images/estadito5.png'), color: '#FDD0C3' },
  { label: 'Mal',       image: require('../../../assets/images/estadito4.png'), color: '#FDDFC3' },
  { label: 'Regular',   image: require('../../../assets/images/estadito3.png'), color: '#FDE9C3' },
  { label: 'Bien',      image: require('../../../assets/images/estadito2.png'), color: '#D4F0E5' },
  { label: 'Genial',    image: require('../../../assets/images/estadito1.png'), color: '#D4F0E5' },
];

/**
 * Pantalla de inicio (Home) de la aplicacion MARAI.
 * Muestra el estado de vibrancia actual de la mascota del usuario (optimo, alerta, estres, critico),
 * una barra de progreso de vibrancia, una seccion para realizar el "Vibe Check" diario
 * y recomendaciones personalizadas del dia.
 */
export default function HomeScreen({ onNavigateProfile }: { onNavigateProfile?: () => void }) {
  const { user, updateVibrancia } = useAuth();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  
  // Estados dinámicos para Vibe Check interactivo
  const [vibeCheckVisible, setVibeCheckVisible] = useState(false);
  const [initialMoodIndex, setInitialMoodIndex] = useState<number | null>(null);

  // Inicializar y sincronizar estados locales con el AuthContext global
  const vibrancia = user?.vibrancia ?? 87;
  const rawEstado = user?.estado ?? 'optimo';

  // Mapear el estado del AuthContext ('optimo' etc.) a la visualización de la mascota ('Óptimo' etc.)
  const estadoMascota = {
    optimo: 'Óptimo',
    alerta: 'Alerta',
    estres: 'Estrés',
    critico: 'Crítico',
  }[rawEstado] || 'Óptimo';

  const estadoText = {
    optimo: 'Estado óptimo — sigue así',
    alerta: 'Estado alerta — toma un descanso',
    estres: 'Estado de estrés — respira profundo',
    critico: 'Estado crítico — requiere atención urgente',
  }[rawEstado] || 'Estado óptimo — sigue así';

  const vibPct = (vibrancia / 100) * 100;

  // Mapa de configuraciones según el estado de la mascota
  const mascotConfig = {
    'Óptimo': {
      image: require('../../../assets/images/marai-optimo.png'),
      gradient: ['#1D9E75', '#7FC9B1', '#E0F5ED'] as const,
      headerGradient: ['#1D9E75', '#5DCAA5'] as const,
      statusBarBg: '#1D9E75',
      textColor: '#1D9E75',
      barColor: '#5DCAA5',
    },
    'Alerta': {
      image: require('../../../assets/images/marai-alerta.png'),
      gradient: ['#EF9F27', '#FDE9C3', '#FFFBEB'] as const,
      headerGradient: ['#EF9F27', '#FBBF24'] as const,
      statusBarBg: '#EF9F27',
      textColor: '#D97706',
      barColor: '#EF9F27',
    },
    'Estrés': {
      image: require('../../../assets/images/marai-estres.png'),
      gradient: ['#F0997B', '#FDDFC3', '#FFF5F2'] as const,
      headerGradient: ['#F0997B', '#F3B982'] as const, // Degradado suave a tono durazno
      statusBarBg: '#F0997B',
      textColor: '#EA580C',
      barColor: '#F0997B',
    },
    'Crítico': {
      image: require('../../../assets/images/marai-critico.png'),
      gradient: ['#E24B4A', '#F3B982', '#FAEEDA'] as const, // Degradado exacto de Figma: Frambuesa suave → Naranja suave → Crema
      headerGradient: ['#E24B4A', '#F3B889'] as const, // Degradado suave no alarmante
      statusBarBg: '#E24B4A',
      textColor: '#E24B4A',
      barColor: '#E24B4A',
    },
  }[estadoMascota] || {
    image: require('../../../assets/images/marai-optimo.png'),
    gradient: ['#1D9E75', '#7FC9B1', '#E0F5ED'] as const,
    headerGradient: ['#1D9E75', '#5DCAA5'] as const,
    statusBarBg: '#1D9E75',
    textColor: '#1D9E75',
    barColor: '#5DCAA5',
  };

  const handleMoodSelect = (moodLabel: string, index: number) => {
    setSelectedMood(moodLabel);
    setInitialMoodIndex(index);
    setVibeCheckVisible(true);
  };

  const handleVibeCheckComplete = async (change: number, final: number, estado: string) => {
    // Mapear estado devuelto por VibeCheckModal a los valores de AuthContext
    const mappedEstado = {
      'Óptimo': 'optimo',
      'Alerta': 'alerta',
      'Estrés': 'estres',
      'Crítico': 'critico',
    }[estado] || 'optimo';

    try {
      await updateVibrancia(final, mappedEstado as any);
      Alert.alert("¡Vibrancia guardada!", "Tu registro ha sido guardado exitosamente en tu historial.");
    } catch (error: any) {
      Alert.alert("Error al guardar", error.message || "No se pudo guardar tu registro. Revisa tus permisos en la base de datos.");
    }
  };

  return (
    <View style={styles.container}>
      <MaraiHeader
        gradientColors={mascotConfig.headerGradient}
        statusBarBgColor={mascotConfig.statusBarBg}
        rightElement={
          <TouchableOpacity onPress={onNavigateProfile} activeOpacity={0.8} style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.nombre?.[0]?.toUpperCase() ?? 'U'}
            </Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Saludo */}
        <Text style={styles.greeting}>Hola, {user?.nombre ?? 'Usuario'}</Text>

        {/* Card mascota + vibrancia */}
        <MaraiCard
          variant="mascot"
          gradientColors={mascotConfig.gradient}
          style={styles.mascotCard}
        >
          <Image
            source={mascotConfig.image}
            style={styles.mascot}
            resizeMode="contain"
          />

          <Text style={[styles.vibranciaValue, { color: mascotConfig.textColor }]}>
            Vibrancia {vibrancia}/100
          </Text>

          {/* Barra de progreso */}
          <View style={styles.progressBar}>
            <View style={[
              styles.progressFill,
              { width: `${vibPct}%`, backgroundColor: mascotConfig.barColor }
            ]} />
          </View>

          <Text style={[styles.estadoText, { color: mascotConfig.textColor }]}>{estadoText}</Text>
        </MaraiCard>



        {/* ¿Cómo te sientes? */}
        <MaraiCard style={styles.moodCard}>
          <Text style={styles.moodTitle}>¿Cómo te sientes hoy?</Text>
          <View style={styles.moodRow}>
            {MOOD_OPTIONS.map((mood, idx) => {
              const isSelected = selectedMood === mood.label;
              return (
                <TouchableOpacity
                  key={mood.label}
                  style={styles.moodOption}
                  activeOpacity={0.8}
                  onPress={() => handleMoodSelect(mood.label, idx)}
                >
                  <View style={[
                    styles.moodCircle,
                    { backgroundColor: isSelected ? '#F5C842' : mood.color },
                    isSelected && styles.moodCircleSelected,
                  ]}>
                    <Image
                      source={mood.image}
                      style={styles.moodImage}
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </MaraiCard>

        {/* Modal de Vibe Check */}
        <VibeCheckModal
          visible={vibeCheckVisible}
          onClose={() => setVibeCheckVisible(false)}
          initialMoodIndex={initialMoodIndex}
          onComplete={handleVibeCheckComplete}
        />

        {/* Recomendación del día */}
        <MaraiCard style={styles.recCard}>
          <Text style={styles.recHeader}>Recomendación del día</Text>
          <Text style={styles.recTitle}>{MOCK_HOME_DATA.recomendacion.titulo}</Text>
          <Text style={styles.recDesc}>{MOCK_HOME_DATA.recomendacion.descripcion}</Text>
          <View style={styles.recButtonWrapper}>
            {/* TODO: Conectar botón con acción del backend */}
            <MaraiButton
              title="Empezar Ahora"
              onPress={() => {}}
              style={styles.recButton}
            />
          </View>
        </MaraiCard>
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
  greeting: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.xs,
  },
  avatarCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.plus,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
  },
  mascotCard: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
  mascot: {
    width: width * 0.68,
    height: width * 0.56,
    marginBottom: Theme.spacing.md,
  },
  vibranciaValue: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: Colors.primaryDark,
    marginBottom: Theme.spacing.sm,
  },
  progressBar: {
    width: '80%',
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: Theme.radius.full,
    overflow: 'hidden',
    marginBottom: Theme.spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Theme.radius.full,
  },
  estadoText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.md,
    color: Colors.primaryDark,
  },
  infoRow: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  infoCard: {
    flex: 1,
    padding: Theme.spacing.md,
  },
  infoLabel: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.primary,
    marginBottom: Theme.spacing.xs,
  },
  infoValue: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  moodCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  moodTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  moodOption: {
    alignItems: 'center',
  },
  moodCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  moodCircleSelected: {
    shadowColor: '#F5C842',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 8,
    elevation: 6,
  },
  moodImage: {
    width: 52,
    height: 52,
  },
  recCard: {
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
  recHeader: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.primary,
    marginBottom: Theme.spacing.sm,
  },
  recTitle: {
    fontFamily: Theme.fonts.extraBold,
    fontSize: Theme.fontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.xs,
  },
  recDesc: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Theme.spacing.lg,
  },
  recButtonWrapper: { alignItems: 'stretch' },
  recButton: {},
});

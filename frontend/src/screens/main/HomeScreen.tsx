// ============================================================
// HomeScreen — Pantalla principal con estado de vibrancia
// ============================================================
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
} from 'react-native';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiButton } from '../../components/common/MaraiButton';
import { MaraiHeader } from '../../components/common/MaraiHeader';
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
  { emoji: '🤩', label: 'Genial' },
  { emoji: '😊', label: 'Bien' },
  { emoji: '😐', label: 'Regular' },
  { emoji: '😟', label: 'Mal' },
  { emoji: '😤', label: 'Estresado' },
];

export default function HomeScreen() {
  const { user } = useAuth();
  const data = MOCK_HOME_DATA;
  const vibPct = (data.vibrancia / data.maxVibrancia) * 100;

  return (
    <View style={styles.container}>
      <MaraiHeader
        rightElement={
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.nombre?.[0]?.toUpperCase() ?? 'U'}
            </Text>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Saludo */}
        <Text style={styles.greeting}>Hola, {user?.nombre ?? 'Usuario'}</Text>

        {/* Card mascota + vibrancia */}
        <MaraiCard style={styles.mascotCard}>
          <Image
            source={require('../../../assets/images/marai-optimo.png')}
            style={styles.mascot}
            resizeMode="contain"
          />

          <Text style={styles.vibranciaValue}>
            Vibrancia {data.vibrancia}/{data.maxVibrancia}
          </Text>

          {/* Barra de progreso */}
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${vibPct}%` }]} />
          </View>

          <Text style={styles.estadoText}>{data.estado}</Text>
        </MaraiCard>

        {/* Fila info rápida */}
        <View style={styles.infoRow}>
          <MaraiCard style={styles.infoCard}>
            <Text style={styles.infoLabel}>Calendario</Text>
            <Text style={styles.infoValue}>Carga: {data.calendario.carga}</Text>
          </MaraiCard>
          <MaraiCard style={styles.infoCard}>
            <Text style={styles.infoLabel}>Tráfico</Text>
            <Text style={styles.infoValue}>{data.trafico.estado}</Text>
          </MaraiCard>
        </View>

        {/* ¿Cómo te sientes? */}
        <MaraiCard style={styles.moodCard}>
          <Text style={styles.moodTitle}>¿Cómo te sientes hoy?</Text>
          <View style={styles.moodRow}>
            {MOOD_OPTIONS.map((mood) => (
              <TouchableOpacity key={mood.label} style={styles.moodOption} activeOpacity={0.7}>
                <Text style={styles.moodEmoji}>{mood.emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </MaraiCard>

        {/* Recomendación del día */}
        <MaraiCard style={styles.recCard}>
          <Text style={styles.recHeader}>Recomendación del día</Text>
          <Text style={styles.recTitle}>{data.recomendacion.titulo}</Text>
          <Text style={styles.recDesc}>{data.recomendacion.descripcion}</Text>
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
    width: width * 0.48,
    height: width * 0.38,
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
    color: Colors.textSecondary,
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
    padding: Theme.spacing.sm,
  },
  moodEmoji: { fontSize: 28 },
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

// HomeScreen - Pantalla principal con AMAI Integrado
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
import { supabase } from '../../supabase'; // Cliente de base de datos

const { width } = Dimensions.get('window');

const MOCK_HOME_DATA = {
  calendario: { carga: 'baja' },
  trafico: { estado: 'Fluido' },
  recomendacion: {
    titulo: 'Respiracion 2 minutos',
    descripcion: 'Reduce el estres antes de tu reunion',
  },
};

const MOOD_OPTIONS = [
  { label: 'Estresado', image: require('../../../assets/images/estadito5.png'), color: '#FDD0C3' },
  { label: 'Mal', image: require('../../../assets/images/estadito4.png'), color: '#FDDFC3' },
  { label: 'Regular', image: require('../../../assets/images/estadito3.png'), color: '#FDE9C3' },
  { label: 'Bien', image: require('../../../assets/images/estadito2.png'), color: '#D4F0E5' },
  { label: 'Genial', image: require('../../../assets/images/estadito1.png'), color: '#D4F0E5' },
];

export default function HomeScreen({ onNavigateProfile }: { onNavigateProfile?: () => void }) {
  const { user, updateVibrancia } = useAuth();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  const [vibeCheckVisible, setVibeCheckVisible] = useState(false);
  const [initialMoodIndex, setInitialMoodIndex] = useState<number | null>(null);

  const vibrancia = user?.vibrancia ?? 87;
  const rawEstado = user?.estado ?? 'optimo';

  // Transformamos el estado tecnico a texto amigable para la interfaz
  const estadoMascota = {
    optimo: 'Optimo',
    alerta: 'Alerta',
    estres: 'Estres',
    critico: 'Critico',
  }[rawEstado] || 'Optimo';

  const estadoText = {
    optimo: 'Estado optimo — sigue asi',
    alerta: 'Estado alerta — toma un descanso',
    estres: 'Estado de estres — respira profundo',
    critico: 'Estado critico — requiere atencion urgente',
  }[rawEstado] || 'Estado optimo — sigue asi';

  const vibPct = (vibrancia / 100) * 100;

  // Mapa de configuracion visual que reacciona automaticamente a los datos de la IA
  const mascotConfig = {
    'Optimo': {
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
    'Estres': {
      image: require('../../../assets/images/marai-estres.png'),
      gradient: ['#F0997B', '#FDDFC3', '#FFF5F2'] as const,
      headerGradient: ['#F0997B', '#F3B982'] as const,
      statusBarBg: '#F0997B',
      textColor: '#EA580C',
      barColor: '#F0997B',
    },
    'Critico': {
      image: require('../../../assets/images/marai-critico.png'),
      gradient: ['#E24B4A', '#F3B982', '#FAEEDA'] as const,
      headerGradient: ['#E24B4A', '#F3B889'] as const,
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

  // Logica de VibeCheck: Guardamos en base de datos, llamamos a la IA y refrescamos pantalla
  const handleVibeCheckComplete = async (change: number, final: number, estado: string) => {
    if (!user?.id) return;

    try {
      // 1. Convertimos la seleccion visual a la escala numerica (1-5) que espera el modelo
      const moodScore = {
        'Optimo': 5,
        'Alerta': 3,
        'Estres': 2,
        'Critico': 1,
      }[estado] || 3;

      // 2. Guardamos el registro historico usando el esquema de salud
      const { error: dbError } = await (supabase as any)
        .schema('health')
        .from('mood_tracking_logs')
        .insert([{ user_id: user.id, mood_score: moodScore }]);

      if (dbError) throw dbError;

      // 3. Traducimos el resultado para el estado global de la app
      const mappedEstado = {
        'Optimo': 'optimo',
        'Alerta': 'alerta',
        'Estres': 'estres',
        'Critico': 'critico',
      }[estado] || 'optimo';

      // 4. Extraemos la sesion segura actual para autorizar la peticion HTTP
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      if (!token) {
        throw new Error("Sesion invalida. Por favor, inicia sesion de nuevo.");
      }

      // 5. Conectamos con el middleware de Python (AMAI)
      const amaiResponse = await fetch(`https://ai.marai.app/api/v1/predict/amai/${user.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });

      let newVibrancy = final;
      let newEstadoIA: 'optimo' | 'alerta' | 'estres' | 'critico' = mappedEstado as any;

      // Si la IA responde bien, usamos su calculo. Si falla, usamos el valor de contingencia.
      if (amaiResponse.ok) {
        const amaiData = await amaiResponse.json();
        newVibrancy = Math.round(amaiData.vibrancy_index) ?? final;

        if (newVibrancy >= 80) newEstadoIA = 'optimo';
        else if (newVibrancy >= 60) newEstadoIA = 'alerta';
        else if (newVibrancy >= 40) newEstadoIA = 'estres';
        else newEstadoIA = 'critico';
      } else {
        console.warn(`AMAI fallo con status: ${amaiResponse.status}`);
        newEstadoIA = mappedEstado as any;
      }

      // 6. Impactamos la interfaz grafica inmediatamente
      updateVibrancia(newVibrancy, newEstadoIA);
      Alert.alert("Registro guardado", `AMAI ajusto tu vibrancia a ${newVibrancy}/100.`);

    } catch (error: any) {
      console.error(error);
      Alert.alert("Error de conexion", error.message || "No pudimos procesar tu estado.");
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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.greeting}>Hola, {user?.nombre ?? 'Usuario'}</Text>

        <MaraiCard variant="mascot" gradientColors={mascotConfig.gradient} style={styles.mascotCard}>
          <Image source={mascotConfig.image} style={styles.mascot} resizeMode="contain" />
          <Text style={[styles.vibranciaValue, { color: mascotConfig.textColor }]}>
            Vibrancia {vibrancia}/100
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${vibPct}%`, backgroundColor: mascotConfig.barColor }]} />
          </View>
          <Text style={[styles.estadoText, { color: mascotConfig.textColor }]}>{estadoText}</Text>
        </MaraiCard>

        <MaraiCard style={styles.moodCard}>
          <Text style={styles.moodTitle}>¿Como te sientes hoy?</Text>
          <View style={styles.moodRow}>
            {MOOD_OPTIONS.map((mood, idx) => {
              const isSelected = selectedMood === mood.label;
              return (
                <TouchableOpacity key={mood.label} style={styles.moodOption} activeOpacity={0.8} onPress={() => handleMoodSelect(mood.label, idx)}>
                  <View style={[styles.moodCircle, { backgroundColor: isSelected ? '#F5C842' : mood.color }, isSelected && styles.moodCircleSelected]}>
                    <Image source={mood.image} style={styles.moodImage} resizeMode="contain" />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </MaraiCard>

        <VibeCheckModal visible={vibeCheckVisible} onClose={() => setVibeCheckVisible(false)} initialMoodIndex={initialMoodIndex} onComplete={handleVibeCheckComplete} />

        <MaraiCard style={styles.recCard}>
          <Text style={styles.recHeader}>Recomendacion del dia</Text>
          <Text style={styles.recTitle}>{MOCK_HOME_DATA.recomendacion.titulo}</Text>
          <Text style={styles.recDesc}>{MOCK_HOME_DATA.recomendacion.descripcion}</Text>
          <View style={styles.recButtonWrapper}>
            <MaraiButton title="Empezar Ahora" onPress={() => { }} style={styles.recButton} />
          </View>
        </MaraiCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingHorizontal: Theme.spacing.md, paddingTop: Theme.spacing.md, paddingBottom: Theme.spacing.xxxl },
  greeting: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.lg, color: Colors.textPrimary, marginBottom: Theme.spacing.md, paddingHorizontal: Theme.spacing.xs },
  avatarCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.plus, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: Colors.white, fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.base },
  mascotCard: { alignItems: 'center', paddingVertical: Theme.spacing.lg, marginBottom: Theme.spacing.md },
  mascot: { width: width * 0.68, height: width * 0.56, marginBottom: Theme.spacing.md },
  vibranciaValue: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.lg, color: Colors.primaryDark, marginBottom: Theme.spacing.sm },
  progressBar: { width: '80%', height: 8, backgroundColor: Colors.border, borderRadius: Theme.radius.full, overflow: 'hidden', marginBottom: Theme.spacing.sm },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: Theme.radius.full },
  estadoText: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.md, color: Colors.primaryDark },
  infoRow: { flexDirection: 'row', gap: Theme.spacing.sm, marginBottom: Theme.spacing.md },
  infoCard: { flex: 1, padding: Theme.spacing.md },
  infoLabel: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.sm, color: Colors.primary, marginBottom: Theme.spacing.xs },
  infoValue: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textSecondary },
  moodCard: { padding: Theme.spacing.md, marginBottom: Theme.spacing.md },
  moodTitle: { fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.base, color: Colors.textPrimary, textAlign: 'center', marginBottom: Theme.spacing.md },
  moodRow: { flexDirection: 'row', justifyContent: 'space-around' },
  moodOption: { alignItems: 'center' },
  moodCircle: { width: 58, height: 58, borderRadius: 29, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  moodCircleSelected: { shadowColor: '#F5C842', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 8, elevation: 6 },
  moodImage: { width: 52, height: 52 },
  recCard: { padding: Theme.spacing.lg, marginBottom: Theme.spacing.md },
  recHeader: { fontFamily: Theme.fonts.semiBold, fontSize: Theme.fontSize.sm, color: Colors.primary, marginBottom: Theme.spacing.sm },
  recTitle: { fontFamily: Theme.fonts.extraBold, fontSize: Theme.fontSize.lg, color: Colors.textPrimary, marginBottom: Theme.spacing.xs },
  recDesc: { fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textSecondary, marginBottom: Theme.spacing.lg },
  recButtonWrapper: { alignItems: 'stretch' },
  recButton: {},
});
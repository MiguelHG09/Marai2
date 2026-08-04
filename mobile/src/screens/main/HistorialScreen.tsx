// ============================================================
// HistorialScreen — Historial de vibrancia con gráficas y UI pastel
// ============================================================
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Image,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useFocusEffect } from '@react-navigation/native';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiHeader } from '../../components/common/MaraiHeader';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { healthService } from '../../services/healthService';
import { vibrancyService } from '../../services/vibrancyService';

const { width } = Dimensions.get('window');

type PeriodKey = '7d' | '30d' | '3m';

const MOCK_PATRON =
  '"Los jueves por la mañana sueles estresarte más. ¿Probamos una rutina previa?"';

const MOODS: Record<number, { label: string, image: any }> = {
  1: { label: 'Estresado', image: require('../../../assets/images/estadito5.png') },
  2: { label: 'Mal',       image: require('../../../assets/images/estadito4.png') },
  3: { label: 'Regular',   image: require('../../../assets/images/estadito3.png') },
  4: { label: 'Bien',      image: require('../../../assets/images/estadito2.png') },
  5: { label: 'Genial',    image: require('../../../assets/images/estadito1.png') },
};

export default function HistorialScreen() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<PeriodKey>('7d');
  const [loading, setLoading] = useState(false);

  const [chartData, setChartData] = useState<{ days: string[]; values: number[] }>({ days: [], values: [] });
  const [stats, setStats] = useState({ promedio: 0, mejorDia: '-', peorHora: '-' });
  const [recentFactors, setRecentFactors] = useState<{label: string, value: string, color: string}[]>([]);
  const [recentMood, setRecentMood] = useState<string>('');
  const [mostFrequentMood, setMostFrequentMood] = useState<{label: string, image: any} | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;

      const loadData = async () => {
        setLoading(true);
        try {
          const now = new Date();
          let fromDate = new Date();

          if (period === '7d') fromDate.setDate(now.getDate() - 7);
          else if (period === '30d') fromDate.setDate(now.getDate() - 30);
          else if (period === '3m') fromDate.setMonth(now.getMonth() - 3);

          const [moodResponse, vibrancyResponse] = await Promise.all([
            healthService.fetchMoodHistory(user.id, fromDate.toISOString()),
            healthService.fetchVibrancyLogs(user.id, fromDate.toISOString())
          ]);

          if (moodResponse.error) throw moodResponse.error;
          const data = moodResponse.data;
          console.log("VIBRANCY RESPONSE:", JSON.stringify(vibrancyResponse, null, 2));

          if (data && data.length > 0) {
            let sum = 0;
            let bestScore = -1;
            let bestDate = '';

            const dayGroups: Record<string, { date: Date, vals: number[] }> = {};
            const moodFrequencies: Record<number, number> = {};

            data.forEach((d: any) => {
              const v = d.mood_score * 20;
              sum += v;
              
              // Count mood frequencies
              if (d.mood_score >= 1 && d.mood_score <= 5) {
                moodFrequencies[d.mood_score] = (moodFrequencies[d.mood_score] || 0) + 1;
              }

              const rawDateStr = d.recorded_at.endsWith('Z') ? d.recorded_at : d.recorded_at + 'Z';
              const dDate = new Date(rawDateStr);
              const dateStr = `${dDate.getFullYear()}-${dDate.getMonth() + 1}-${dDate.getDate()}`;

              if (!dayGroups[dateStr]) {
                dayGroups[dateStr] = { date: dDate, vals: [] };
              }
              dayGroups[dateStr].vals.push(v);
            });

            const aggregated = Object.values(dayGroups).map(group => {
              const avg = group.vals.reduce((a, b) => a + b, 0) / group.vals.length;
              if (avg > bestScore) {
                bestScore = avg;
                bestDate = group.date.toLocaleDateString('es-ES', { weekday: 'long' });
              }
              return {
                date: group.date,
                val: Math.round(avg)
              };
            });

            const finalData = aggregated.slice(0, 7).reverse();

            setChartData({
              days: finalData.map(g => g.date.toLocaleDateString('es-ES', { weekday: 'short' }).substring(0, 3)),
              values: finalData.map(g => g.val)
            });

            let maxCount = 0;
            let mostFrequent = 3;
            Object.keys(moodFrequencies).forEach(scoreStr => {
              const score = Number(scoreStr);
              if (moodFrequencies[score] > maxCount) {
                maxCount = moodFrequencies[score];
                mostFrequent = score;
              }
            });
            setMostFrequentMood(MOODS[mostFrequent]);

            setStats({
              promedio: Math.round(sum / data.length),
              mejorDia: bestDate.charAt(0).toUpperCase() + bestDate.slice(1),
              peorHora: '-'
            });
          } else {
            setChartData({ days: [], values: [] });
            setStats({ promedio: 0, mejorDia: '-', peorHora: '-' });
            setMostFrequentMood(null);
          }

          if (vibrancyResponse.data && vibrancyResponse.data.length > 0) {
            // Extraemos los factores del registro más reciente (o del día actual)
            const latestLog = vibrancyResponse.data[0];
            if (latestLog.context_factors) {
              let contextFactors = latestLog.context_factors as any;
              if (typeof contextFactors === 'string') {
                try { contextFactors = JSON.parse(contextFactors); } catch (e) {}
              }
              setRecentMood(contextFactors?.selected_mood || '');
              let factors: string[] = contextFactors?.factors || [];
              
              // Asignar colores/iconos mock dependiendo del factor, para mantener la estética visual
              const mappedFactors = factors.map(f => {
                const isBoost = f.toLowerCase().includes('ejercicio') || f.toLowerCase().includes('saludable');
                return {
                  label: f,
                  value: isBoost ? '+10' : '-10',
                  color: isBoost ? Colors.success : Colors.danger
                };
              });
              setRecentFactors(mappedFactors);
            } else {
              setRecentFactors([]);
              setRecentMood('');
            }
          }
        } catch (err) {
          console.error("Error cargando historial", err);
        } finally {
          setLoading(false);
        }
      };

      loadData();
    }, [user, period])
  );

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#FDF2F8', 
    backgroundGradientTo: '#FCE7F3', 
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(236, 72, 153, ${opacity})`, 
    labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`, 
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: '#DB2777', 
    },
  };

  return (
    <View style={styles.container}>
      <MaraiHeader title="" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Observa cómo cambia tu estado de ánimo</Text>
        <Text style={styles.pageSubtitle}>Tu vibrancia y nivel de balance</Text>

        <View style={styles.periodRow}>
          {(['7d', '30d', '3m'] as PeriodKey[]).map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.periodButton, period === p && styles.periodButtonActive]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
                {p === '7d' ? '7 días' : p === '30d' ? '30 días' : '3 meses'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <MaraiCard style={styles.chartCard}>
            <ActivityIndicator size="large" color={Colors.primary} style={{ height: 220 }} />
          </MaraiCard>
        ) : chartData.values.length > 0 ? (
          <View style={styles.chartContainer}>
            <LineChart
              data={{
                labels: chartData.days,
                datasets: [
                  {
                    data: chartData.values,
                  },
                  {
                    data: chartData.values.length > 0 ? chartData.values.map(() => 100) : [100],
                    withDots: false,
                    color: () => 'rgba(0,0,0,0)'
                  }
                ],
              }}
              width={width - 32}
              height={220}
              yAxisLabel=""
              yAxisSuffix=""
              yAxisInterval={1}
              chartConfig={chartConfig}
              bezier
              style={{
                marginVertical: 8,
                borderRadius: 24,
              }}
              withVerticalLines={false}
              withHorizontalLines={true}
              segments={3}
              fromZero={true}
              formatYLabel={(val) => {
                const num = parseInt(val);
                if (num >= 90) return " Óptimo";
                if (num >= 60) return " Alerta";
                if (num >= 30) return " Estrés";
                return " Crítico";
              }}
            />
          </View>
        ) : (
          <MaraiCard style={styles.chartCard}>
            <View style={{ height: 130, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: Colors.textMuted }}>No hay datos suficientes para este período.</Text>
            </View>
          </MaraiCard>
        )}

        <View style={styles.statsRow}>
          <MaraiCard style={[styles.statCard, { backgroundColor: '#F0FDF4' }]}>
            <Text style={styles.statLabel}>Promedio</Text>
            <Text style={[styles.statValue, { color: '#15803D', fontSize: 16 }]} numberOfLines={1} adjustsFontSizeToFit>
              {stats.promedio ? vibrancyService.getEstadoFromScore(Number(stats.promedio)).toUpperCase() : '-'}
            </Text>
          </MaraiCard>
          <MaraiCard style={[styles.statCard, { backgroundColor: '#FFFBEB' }]}>
            <Text style={styles.statLabel}>Mejor día</Text>
            <Text style={[styles.statValue, { color: '#B45309' }]} numberOfLines={1} adjustsFontSizeToFit>{stats.mejorDia}</Text>
          </MaraiCard>
          <MaraiCard style={[styles.statCard, { backgroundColor: '#FEF2F2' }]}>
            <Text style={styles.statLabel}>Peor hora</Text>
            <Text style={[styles.statValue, { color: '#B91C1C' }]}>{stats.peorHora}</Text>
          </MaraiCard>
        </View>

        {mostFrequentMood && (
          <>
            <Text style={styles.sectionTitle}>Estado más frecuente</Text>
            <MaraiCard style={[styles.desglosCard, { alignItems: 'center', backgroundColor: '#FFF5F5' }]}>
              <Image source={mostFrequentMood.image} style={{ width: 80, height: 80, marginBottom: 8 }} resizeMode="contain" />
              <Text style={{ fontFamily: Theme.fonts.bold, fontSize: Theme.fontSize.lg, color: Colors.textPrimary }}>
                {mostFrequentMood.label}
              </Text>
              <Text style={{ fontFamily: Theme.fonts.regular, fontSize: Theme.fontSize.sm, color: Colors.textMuted, marginTop: 4, textAlign: 'center' }}>
                Este ha sido tu estado de ánimo más recurrente en este periodo.
              </Text>
            </MaraiCard>
          </>
        )}

        <Text style={styles.sectionTitle}>Desglose de factores recientes</Text>
        <MaraiCard style={styles.desglosCard}>
          {recentMood ? (
            <Text style={{ fontFamily: Theme.fonts.semiBold, marginBottom: 12, color: Colors.textSecondary }}>
              Último estado: <Text style={{ color: Colors.primaryDark, fontFamily: Theme.fonts.bold }}>{recentMood}</Text>
            </Text>
          ) : null}

          {recentFactors.length > 0 ? (
            recentFactors.map((factor) => (
              <View key={factor.label} style={styles.factorRow}>
                <Text style={styles.factorLabel}>{factor.label}</Text>
                <View style={[styles.factorBar, { backgroundColor: factor.value.startsWith('+') ? Colors.successLight : Colors.dangerLight }]}>
                  <View style={[styles.factorFill, { width: `${Math.abs(parseInt(factor.value))}%`, backgroundColor: factor.color }]} />
                </View>
                <Text style={[styles.factorValue, { color: factor.color }]}>
                  {factor.value.startsWith('+') ? 'Positivo' : 'Negativo'}
                </Text>
              </View>
            ))
          ) : (
            <Text style={{ color: Colors.textMuted, textAlign: 'center', marginVertical: 10 }}>
              No hay factores registrados recientemente. ¡Haz tu Vibe Check!
            </Text>
          )}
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
  pageTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.xl,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  pageSubtitle: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.md,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Theme.spacing.lg,
  },
  periodRow: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  periodButton: {
    flex: 1,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  periodButtonActive: {
    backgroundColor: Colors.primaryPastel,
    borderColor: Colors.primary,
  },
  periodText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
  },
  periodTextActive: { color: Colors.primaryDark },
  chartContainer: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 8,
    marginBottom: Theme.spacing.lg,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  chartCard: { marginBottom: Theme.spacing.md, padding: Theme.spacing.md },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: Theme.spacing.md,
  },
  statCard: {
    flex: 1,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
  },
  statLabel: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 4,
    textAlign: 'center',
  },
  statValue: {
    fontFamily: Theme.fonts.extraBold,
    fontSize: 16,
    color: Colors.plus,
    textAlign: 'center',
  },
  patternCard: {
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
  },
  patternTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.base,
    color: Colors.plus,
    marginBottom: Theme.spacing.sm,
  },
  patternText: {
    fontFamily: Theme.fonts.regular,
    fontSize: Theme.fontSize.sm,
    color: Colors.textPrimary,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.md,
    textAlign: 'center',
  },
  desglosCard: { padding: Theme.spacing.md, marginBottom: Theme.spacing.md },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.spacing.sm,
    gap: Theme.spacing.sm,
  },
  factorLabel: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    flex: 1,
  },
  factorBar: {
    flex: 1,
    height: 10,
    borderRadius: Theme.radius.full,
    overflow: 'hidden',
  },
  factorFill: {
    height: '100%',
    borderRadius: Theme.radius.full,
  },
  factorValue: {
    fontFamily: Theme.fonts.bold,
    fontSize: Theme.fontSize.sm,
    width: 70,
    textAlign: 'right',
  },
});

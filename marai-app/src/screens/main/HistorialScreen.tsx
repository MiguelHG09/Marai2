// ============================================================
// HistorialScreen — Historial de vibrancia con gráficas
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { MaraiCard } from '../../components/common/MaraiCard';
import { MaraiHeader } from '../../components/common/MaraiHeader';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { healthService } from '../../services/healthService';

const { width } = Dimensions.get('window');

type PeriodKey = '7d' | '30d' | '3m';

const MOCK_PATRON =
  '"Los jueves por la mañana sueles estresarte más. ¿Probamos una rutina previa?"';

// Mini gráfica de barras SVG-free con Views y diseño 100% responsive
const BarChart = ({ data }: { data: { days: string[]; values: number[] } }) => {
  const max = Math.max(...data.values, 1);

  return (
    <View style={chartStyles.container}>
      {data.days.map((day, i) => {
        const barPercent = Math.min(Math.max((data.values[i] / max) * 100, 8), 100);
        return (
          <View key={`${day}-${i}`} style={chartStyles.barColumn}>
            <Text style={chartStyles.value} numberOfLines={1}>{Math.round(data.values[i])}</Text>
            <View style={chartStyles.barWrapper}>
              <View
                style={[
                  chartStyles.bar,
                  {
                    height: `${barPercent}%`,
                    width: '60%',
                    maxWidth: 24,
                    minWidth: 14,
                    backgroundColor: i === data.values.indexOf(max) ? Colors.primary : Colors.primaryLight,
                  },
                ]}
              />
            </View>
            <Text style={chartStyles.label} numberOfLines={1}>{day}</Text>
          </View>
        );
      })}
    </View>
  );
};

const chartStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 160,
    paddingTop: 16,
    paddingHorizontal: 4,
    marginVertical: Theme.spacing.sm,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
  },
  barWrapper: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginVertical: 4,
  },
  bar: {
    borderRadius: Theme.radius.sm,
    minHeight: 4,
  },
  value: {
    fontFamily: Theme.fonts.bold,
    fontSize: 11,
    color: Colors.primary,
  },
  label: {
    fontFamily: Theme.fonts.regular,
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 4,
  },
});

/**
 * Pantalla de historial de bienestar y vibrancia (HistorialScreen) de MARAI.
 * Muestra una grafica de barras del comportamiento de vibrancia en un lapso (7 dias, 30 dias, 3 meses),
 * un resumen estadistico de habitos (promedio, mejor dia, peor hora), patrones detectados por la aplicacion
 * y el desglose detallado de los factores que mas impactan la vibrancia del usuario.
 */
export default function HistorialScreen() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<PeriodKey>('7d');
  const [loading, setLoading] = useState(false);
  
  const [chartData, setChartData] = useState<{ days: string[]; values: number[] }>({ days: [], values: [] });
  const [stats, setStats] = useState({ promedio: 0, mejorDia: '-', peorHora: '-' });

  React.useEffect(() => {
    if (!user) return;
    
    const loadData = async () => {
      setLoading(true);
      try {
        const now = new Date();
        let fromDate = new Date();
        
        if (period === '7d') fromDate.setDate(now.getDate() - 7);
        else if (period === '30d') fromDate.setDate(now.getDate() - 30);
        else if (period === '3m') fromDate.setMonth(now.getMonth() - 3);
        
        const { data, error } = await healthService.fetchMoodHistory(user.id, fromDate.toISOString());
        
        if (error) throw error;
        
        if (data && data.length > 0) {
          // Procesamiento básico: Agrupar por día (si es 7d)
          const formatStr = { '7d': 'short', '30d': 'numeric', '3m': 'short' };
          
          let sum = 0;
          let bestScore = -1;
          let bestDate = '';
          
          // Agrupar por día (YYYY-MM-DD)
          const dayGroups: Record<string, { date: Date, vals: number[] }> = {};

          data.forEach((d: any) => {
            const v = d.mood_score * 20;
            sum += v;
            
            // La BD guarda timestamp (sin zona) que es realmente UTC por el now().
            // Agregamos 'Z' para que JS lo interprete como UTC y lo convierta bien a hora local (Tegucigalpa).
            const rawDateStr = d.recorded_at.endsWith('Z') ? d.recorded_at : d.recorded_at + 'Z';
            const dDate = new Date(rawDateStr);
            
            // Extraer el año, mes y día de la fecha LOCAL (del dispositivo), no UTC
            const dateStr = `${dDate.getFullYear()}-${dDate.getMonth() + 1}-${dDate.getDate()}`;
            
            if (!dayGroups[dateStr]) {
              dayGroups[dateStr] = { date: dDate, vals: [] };
            }
            dayGroups[dateStr].vals.push(v);
          });
          
          // Calcular el promedio por día y encontrar el mejor día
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
          
          // Tomar los últimos 7, 30 o 90 días según corresponda (aquí simplificamos a 7 columnas para el UI actual)
          const finalData = aggregated.slice(0, 7).reverse(); 
          
          setChartData({
            days: finalData.map(g => g.date.toLocaleDateString('es-ES', { weekday: 'short' }).substring(0,3)),
            values: finalData.map(g => g.val)
          });
          
          setStats({
            promedio: Math.round(sum / data.length),
            mejorDia: bestDate.charAt(0).toUpperCase() + bestDate.slice(1),
            peorHora: '-' // Requiere análisis complejo
          });
        } else {
          setChartData({ days: [], values: [] });
          setStats({ promedio: 0, mejorDia: '-', peorHora: '-' });
        }
      } catch (err) {
        console.error("Error cargando historial", err);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [user, period]);

  return (
    <View style={styles.container}>
      <MaraiHeader title="" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Mi historial de Vibrancia</Text>

        {/* Selector de período */}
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

        {/* Gráfica */}
        <MaraiCard style={styles.chartCard}>
          {loading ? (
            <ActivityIndicator size="large" color={Colors.primary} style={{ height: 130 }} />
          ) : chartData.values.length > 0 ? (
            <BarChart data={chartData} />
          ) : (
            <View style={{ height: 130, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: Colors.textMuted }}>No hay datos suficientes para este período.</Text>
            </View>
          )}
        </MaraiCard>

        {/* Estadísticas */}
        <View style={styles.statsRow}>
          <MaraiCard style={styles.statCard}>
            <Text style={styles.statLabel}>Promedio</Text>
            <Text style={styles.statValue}>{stats.promedio || '-'}</Text>
          </MaraiCard>
          <MaraiCard style={styles.statCard}>
            <Text style={styles.statLabel}>Mejor día</Text>
            <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>{stats.mejorDia}</Text>
          </MaraiCard>
          <MaraiCard style={styles.statCard}>
            <Text style={styles.statLabel}>Peor hora</Text>
            <Text style={styles.statValue}>{stats.peorHora}</Text>
          </MaraiCard>
        </View>

        {/* Patrón detectado */}
        <MaraiCard style={styles.patternCard} variant="plus">
          <Text style={styles.patternTitle}>Patrón detectado</Text>
          <Text style={styles.patternText}>{MOCK_PATRON}</Text>
        </MaraiCard>

        {/* Desglose de factores */}
        <Text style={styles.sectionTitle}>Desglose de factores</Text>
        <MaraiCard style={styles.desglosCard}>
          {[
            { label: 'Sueño', value: '+12', color: Colors.success },
            { label: 'Tráfico', value: '-19', color: Colors.danger },
            { label: 'Ejercicio', value: '+14', color: Colors.success },
            { label: 'Reuniones', value: '-8', color: Colors.danger },
            { label: 'Calendario', value: '+6', color: Colors.success },
          ].map((factor) => (
            <View key={factor.label} style={styles.factorRow}>
              <Text style={styles.factorLabel}>{factor.label}</Text>
              <View style={[styles.factorBar, { backgroundColor: factor.value.startsWith('+') ? Colors.successLight : Colors.dangerLight }]}>
                <View style={[styles.factorFill, { width: `${Math.abs(parseInt(factor.value))}%`, backgroundColor: factor.color }]} />
              </View>
              <Text style={[styles.factorValue, { color: factor.color }]}>{factor.value}</Text>
            </View>
          ))}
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
    width: 70,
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
    width: 30,
    textAlign: 'right',
  },
});

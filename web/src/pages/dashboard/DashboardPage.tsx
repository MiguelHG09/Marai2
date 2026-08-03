import { useEffect, useState } from 'react';
import { Colors } from '../../constants/colors';
import DashboardShell from '../../components/dashboard/layout/DashboardShell';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import MetricCard from '../../components/dashboard/metrics/MetricCard';
import ConversionsChart from '../../components/dashboard/charts/ConversionsChart';
import ServicesTable from '../../components/dashboard/table/ServicesTable';
import ActionButtons from '../../components/dashboard/actions/ActionButtons';
import { dashboardMetricsService, type DashboardMetrics } from '../../services/dashboardMetricsService';
import styles from './DashboardPage.module.css';

// Página "Métricas" del portal de partner: muestra conversiones totales, gráfico por servicio y tabla de servicios.
export default function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Al montar la página, pide las métricas al backend (GET /api/v1/partner/metricas).
    async function loadMetrics() {
      setLoading(true);
      setError(null);
      try {
        const data = await dashboardMetricsService.getMetrics();
        setMetrics(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar las métricas.');
      } finally {
        setLoading(false);
      }
    }

    loadMetrics();
  }, []);

  return (
    <DashboardShell>
      <DashboardHeader title="Métricas" planLabel="Conversiones registradas por código QR" />

      {error && (
        <p className={styles.footerText} style={{ color: Colors.danger }}>
          {error}
        </p>
      )}

      {loading || !metrics ? (
        <p className={styles.footerText} style={{ color: Colors.textMutedWarm }}>
          Cargando métricas...
        </p>
      ) : (
        <>
          <section className={styles.topSection}>
            <div className={styles.metricsGrid}>
              <MetricCard {...metrics.conversions} />
            </div>

            <ConversionsChart data={metrics.conversionsByService} />
          </section>

          <section>
            <ServicesTable services={metrics.servicios} conversionsByService={metrics.conversionsByService} />
          </section>

          <ActionButtons />
        </>
      )}
    </DashboardShell>
  );
}

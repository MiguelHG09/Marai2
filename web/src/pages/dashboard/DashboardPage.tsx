import DashboardShell from '../../components/dashboard/layout/DashboardShell';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import MetricCard from '../../components/dashboard/metrics/MetricCard';
import ConversionsChart from '../../components/dashboard/charts/ConversionsChart';
import ServicesTable from '../../components/dashboard/table/ServicesTable';
import ActionButtons from '../../components/dashboard/actions/ActionButtons';
import { metricsData, servicesData, conversionsByService } from '../../data/mockData';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  return (
    <DashboardShell>
      <DashboardHeader title="Yoga Studio Central" planLabel="Premium" />

      <section className={styles.topSection}>
        <div className={styles.metricsGrid}>
          <MetricCard {...metricsData.conversions} />
          <MetricCard {...metricsData.cpa} />
        </div>

        <ConversionsChart data={conversionsByService} />
      </section>

      <section>
        <ServicesTable services={servicesData} />
      </section>

      <ActionButtons />
    </DashboardShell>
  );
}

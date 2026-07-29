import DashboardShell from '../../components/dashboard/layout/DashboardShell';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import MetricCard from '../../components/dashboard/metrics/MetricCard';
import ClicksChart from '../../components/dashboard/charts/ClicksChart';
import ConversionsChart from '../../components/dashboard/charts/ConversionsChart';
import ServicesTable from '../../components/dashboard/table/ServicesTable';
import ActionButtons from '../../components/dashboard/actions/ActionButtons';
import { metricsData, clicksByDay, servicesData, conversionsByService } from '../../data/mockData';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  return (
    <DashboardShell>
      <DashboardHeader title="Yoga Studio Central" planLabel="Premium" />

      <section className={styles.metricsGrid}>
        <MetricCard {...metricsData.impressions} />
        <MetricCard {...metricsData.ctr} />
        <MetricCard {...metricsData.conversions} />
        <MetricCard {...metricsData.cpa} />
      </section>

      <section className={styles.chartsSection}>
        <ClicksChart data={clicksByDay} />
        <ConversionsChart data={conversionsByService} />
      </section>

      <section>
        <ServicesTable services={servicesData} />
      </section>

      <ActionButtons />
    </DashboardShell>
  );
}

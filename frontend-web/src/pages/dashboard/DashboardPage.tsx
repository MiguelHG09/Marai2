import { Colors } from '../../constants/colors';
import Sidebar from '../../components/dashboard/layout/Sidebar';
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
    <div className={styles.page} style={{ backgroundColor: Colors.background }}>
      <Sidebar activeItem="metricas" />

      <main className={styles.content}>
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

        <section className={styles.tableSection}>
          <ServicesTable services={servicesData} />
        </section>

        <ActionButtons />
      </main>
    </div>
  );
}

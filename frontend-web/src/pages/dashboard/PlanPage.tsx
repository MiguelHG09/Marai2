import { Colors } from '../../constants/colors';
import DashboardShell from '../../components/dashboard/layout/DashboardShell';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import CurrentPlanBanner from '../../components/dashboard/plan/CurrentPlanBanner';
import PlanCard from '../../components/dashboard/plan/PlanCard';
import PaymentHistoryTable from '../../components/dashboard/plan/PaymentHistoryTable';
import { planOptions, paymentHistory } from '../../data/mockData';
import styles from './PlanPage.module.css';

export default function PlanPage() {
  return (
    <DashboardShell>
      <DashboardHeader
        title="Yoga Studio Central"
        planLabel="Premium"
        actions={
          <button type="button" className={styles.manageLink} style={{ color: Colors.textSecondary }}>
            Gestión de suscripción
          </button>
        }
      />

      <CurrentPlanBanner planName="Premium" renewalDate="1 de mayo, 2025" />

      <section className={styles.plansSection}>
        <h2 className={styles.sectionTitle} style={{ color: Colors.textDarkWarm }}>
          Planes disponibles
        </h2>

        <div className={styles.plansGrid}>
          {planOptions.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
      </section>

      <section className={styles.sectionBlock}>
        <h2 className={styles.sectionTitle} style={{ color: Colors.textDarkWarm }}>
          Historial de pagos
        </h2>
        <PaymentHistoryTable payments={paymentHistory} />
      </section>
    </DashboardShell>
  );
}

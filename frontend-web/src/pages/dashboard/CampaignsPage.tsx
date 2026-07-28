import { useState } from 'react';
import { Colors } from '../../constants/colors';
import DashboardShell from '../../components/dashboard/layout/DashboardShell';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import MetricCard from '../../components/dashboard/metrics/MetricCard';
import CampaignCard from '../../components/dashboard/campaigns/CampaignCard';
import CampaignHistoryTable from '../../components/dashboard/campaigns/CampaignHistoryTable';
import CreateCampaignModal from '../../components/dashboard/modals/CreateCampaignModal';
import Button from '../../components/common/Button';
import ChevronDownIcon from '../../components/common/icons/ChevronDownIcon';
import { campaignMetrics, activeCampaigns, campaignHistory } from '../../data/mockData';
import styles from './CampaignsPage.module.css';

export default function CampaignsPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const activeCount = activeCampaigns.filter((c) => c.estado === 'activa').length;

  return (
    <DashboardShell>
      <DashboardHeader
        title="Yoga Studio Central"
        planLabel="Premium"
        actions={
          <>
            <button
              type="button"
              className={styles.filterButton}
              style={{ backgroundColor: Colors.white, border: `1px solid ${Colors.border}`, color: Colors.textSecondary }}
            >
              Este mes
              <ChevronDownIcon color={Colors.textSecondary} />
            </button>
            <Button color="purple" variant="solid" size="sm" onClick={() => setShowCreateModal(true)}>
              + Crear campaña
            </Button>
          </>
        }
      />

      <section className={styles.metricsGrid}>
        <MetricCard {...campaignMetrics.activeCampaigns} />
        <MetricCard {...campaignMetrics.totalReach} />
        <MetricCard {...campaignMetrics.couponsRedeemed} />
      </section>

      <section className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} style={{ color: Colors.textDarkWarm }}>
            Campañas activas
          </h2>
          <span className={styles.sectionCount} style={{ color: Colors.textMutedWarm }}>
            {activeCount} activas
          </span>
        </div>

        <div className={styles.cardsGrid}>
          {activeCampaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      </section>

      <section className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} style={{ color: Colors.textDarkWarm }}>
            Historial de campañas
          </h2>
          <button type="button" className={styles.viewAllLink} style={{ color: Colors.plusDark }}>
            Ver todo →
          </button>
        </div>

        <CampaignHistoryTable items={campaignHistory} />
      </section>

      {showCreateModal && <CreateCampaignModal onClose={() => setShowCreateModal(false)} />}
    </DashboardShell>
  );
}

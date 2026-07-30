import { Colors } from '../../../constants/colors';
import { ActiveCampaign } from '../../../types/dashboard.types';
import CategoryTag from '../badges/CategoryTag';
import StatusBadge from '../badges/StatusBadge';
import ProgressBar from '../ProgressBar';
import Button from '../../common/Button';
import styles from './CampaignCard.module.css';

interface CampaignCardProps {
  campaign: ActiveCampaign;
  onViewDetails?: (id: number) => void;
}

// Mismo mapeo de color por categoría que usa el donut del Dashboard.
const CATEGORY_PROGRESS_COLOR: Record<ActiveCampaign['categoria'], string> = {
  Ejercicio: Colors.primaryDark,
  Mindfulness: Colors.plusDark,
  Nutrición: Colors.partner
};

export default function CampaignCard({ campaign, onViewDetails }: CampaignCardProps) {
  const percent = Math.round((campaign.cuponesReclamados / campaign.cuponesTotales) * 100);
  const progressColor = CATEGORY_PROGRESS_COLOR[campaign.categoria];

  return (
    <div className={styles.card} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}` }}>
      <div className={styles.topRow}>
        <CategoryTag categoria={campaign.categoria} />
        <StatusBadge status={campaign.estado} />
      </div>

      <h3 className={styles.title} style={{ color: Colors.textDarkWarm }}>
        {campaign.nombre}
      </h3>
      <p className={styles.description} style={{ color: Colors.textMutedWarm }}>
        {campaign.descripcion}
      </p>

      <div className={styles.progressRow}>
        <span className={styles.progressLabel} style={{ color: Colors.textBodyWarm }}>
          {campaign.cuponesReclamados} de {campaign.cuponesTotales} cupones reclamados
        </span>
        <span className={styles.progressPercent} style={{ color: progressColor }}>
          {percent}%
        </span>
      </div>
      <ProgressBar percent={percent} color={progressColor} trackColor={Colors.divider} />

      <div className={styles.bottomRow}>
        <span className={styles.dateRange} style={{ color: Colors.textMutedWarm }}>
          {campaign.fechaInicio} — {campaign.fechaFin}
        </span>
        <Button color="purple" variant="outline" size="sm" onClick={() => onViewDetails?.(campaign.id)}>
          Ver detalles
        </Button>
      </div>
    </div>
  );
}

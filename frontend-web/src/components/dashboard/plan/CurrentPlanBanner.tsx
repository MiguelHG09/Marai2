import { Colors } from '../../../constants/colors';
import StatusBadge from '../badges/StatusBadge';
import styles from './CurrentPlanBanner.module.css';

interface CurrentPlanBannerProps {
  planName: string;
  renewalDate: string;
  onCancelPlan?: () => void;
}

export default function CurrentPlanBanner({ planName, renewalDate, onCancelPlan }: CurrentPlanBannerProps) {
  return (
    <div className={styles.banner} style={{ backgroundColor: Colors.plusDark }}>
      <div className={styles.text}>
        <span className={styles.label} style={{ color: 'rgba(255,255,255,0.7)' }}>
          Tu plan actual
        </span>
        <h2 className={styles.planName} style={{ color: Colors.white }}>
          {planName}
        </h2>
        <span className={styles.renewal} style={{ color: 'rgba(255,255,255,0.7)' }}>
          Renovación: {renewalDate}
        </span>
      </div>

      <div className={styles.actions}>
        <StatusBadge status="activo" />
        <button type="button" className={styles.cancelButton} style={{ borderColor: Colors.white, color: Colors.white }} onClick={onCancelPlan}>
          Cancelar plan
        </button>
      </div>
    </div>
  );
}

import { Colors } from '../../../constants/colors';
import { PlanOption } from '../../../types/dashboard.types';
import CheckIcon from '../../common/icons/CheckIcon';
import XIcon from '../../common/icons/XIcon';
import Button from '../../common/Button';
import styles from './PlanCard.module.css';

interface PlanCardProps {
  plan: PlanOption;
  onSelect?: (planId: PlanOption['id']) => void;
}

export default function PlanCard({ plan, onSelect }: PlanCardProps) {
  const isPremium = plan.id === 'premium';

  return (
    <div
      className={styles.card}
      style={{
        backgroundColor: isPremium ? Colors.plusLight : Colors.white,
        border: `1px solid ${isPremium ? Colors.featurePurpleBorder : Colors.borderWarm}`
      }}
    >
      <div className={styles.headerRow}>
        <h3 className={styles.name} style={{ color: Colors.textDarkWarm }}>
          {plan.name}
        </h3>
        <span
          className={styles.badge}
          style={{
            backgroundColor: plan.isCurrent ? Colors.plusDark : Colors.divider,
            color: plan.isCurrent ? Colors.white : Colors.textMutedWarm
          }}
        >
          {plan.isCurrent ? 'Tu plan actual' : 'Gratis'}
        </span>
      </div>

      <p className={styles.price} style={{ color: Colors.textDarkWarm }}>
        {plan.price}
        <span className={styles.priceNote} style={{ color: Colors.textMutedWarm }}>
          {plan.priceNote}
        </span>
      </p>

      <ul className={styles.features}>
        {plan.features.map((feature) => (
          <li key={feature.label} className={styles.feature}>
            {feature.included ? (
              <CheckIcon color={Colors.success} size={16} />
            ) : (
              <XIcon color={Colors.partnerDark} size={14} />
            )}
            <span style={{ color: feature.included ? Colors.textBodyWarm : Colors.textDisabledWarm }}>
              {feature.label}
            </span>
          </li>
        ))}
      </ul>

      {plan.isCurrent ? (
        <Button color="purple" variant="solid" size="sm" disabled className={styles.ctaFull}>
          Plan actual
        </Button>
      ) : (
        <Button color="purple" variant="outline" size="sm" className={styles.ctaFull} onClick={() => onSelect?.(plan.id)}>
          Cambiar a {plan.name}
        </Button>
      )}
    </div>
  );
}

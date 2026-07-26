import { Colors } from '../../../constants/colors';
import { MetricVariant } from '../../../types/dashboard.types';
import styles from './MetricCard.module.css';

interface MetricCardProps {
  title: string;
  value: string | number;
  change: string;
  isPositive: boolean;
  variant: MetricVariant;
}

// Mismo patrón que CARD_TOKENS en components/common/FeatureCard.tsx
const CARD_TOKENS: Record<MetricVariant, { bg: string; label: string; value: string }> = {
  amber: { bg: Colors.partnerLight, label: Colors.partner, value: Colors.partnerHover },
  teal: { bg: Colors.featureTealBg, label: Colors.primaryDark, value: Colors.primaryDark },
  purple: { bg: Colors.plusLight, label: Colors.plusDark, value: Colors.plusDark }
};

export default function MetricCard({ title, value, change, isPositive, variant }: MetricCardProps) {
  const tokens = CARD_TOKENS[variant];
  const changeColor = isPositive ? Colors.success : Colors.danger;

  return (
    <div className={styles.card} style={{ backgroundColor: tokens.bg }}>
      <h3 className={styles.title} style={{ color: tokens.label }}>
        {title}
      </h3>
      <p className={styles.value} style={{ color: tokens.value }}>
        {value}
      </p>
      <span className={styles.change} style={{ color: changeColor }}>
        {isPositive ? '↑' : '↓'} {change}
      </span>
    </div>
  );
}

import type { ReactNode } from 'react';
import { Colors } from '../../constants/colors';
import styles from './FeatureCard.module.css';

type FeatureCardColor = 'teal' | 'amber' | 'purple';

type FeatureCardProps = {
  color: FeatureCardColor;
  icon: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
};

const CARD_TOKENS: Record<FeatureCardColor, { bg: string; border: string; badge: string; text: string }> = {
  teal: { bg: Colors.featureTealBg, border: Colors.featureTealBorder, badge: Colors.primaryDark, text: Colors.primaryDark },
  amber: { bg: Colors.partnerLight, border: Colors.featureAmberBorder, badge: Colors.partner, text: Colors.partner },
  purple: { bg: Colors.plusLight, border: Colors.featurePurpleBorder, badge: Colors.plusDark, text: Colors.plusDark },
};

// Card de feature/beneficio — Figma nodos 21:93, 21:105, 21:119
export default function FeatureCard({ color, icon, eyebrow, title, description }: FeatureCardProps) {
  const tokens = CARD_TOKENS[color];

  return (
    <div className={styles.card} style={{ backgroundColor: tokens.bg, borderColor: tokens.border }}>
      <div className={styles.badge} style={{ backgroundColor: tokens.badge }}>
        {icon}
      </div>
      <p className={styles.eyebrow} style={{ color: tokens.text }}>
        {eyebrow}
      </p>
      <h3 className={styles.title} style={{ color: Colors.textDarkWarm }}>
        {title}
      </h3>
      <p className={styles.description} style={{ color: Colors.textBodyWarm }}>
        {description}
      </p>
    </div>
  );
}

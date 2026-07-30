import { Colors } from '../../../constants/colors';
import { ServiceCategory } from '../../../types/dashboard.types';
import styles from './CategoryTag.module.css';

interface CategoryTagProps {
  categoria: ServiceCategory;
}

const CATEGORY_TOKENS: Record<ServiceCategory, { bg: string; text: string }> = {
  Ejercicio: { bg: Colors.featureTealBg, text: Colors.primaryDark },
  Mindfulness: { bg: Colors.plusLight, text: Colors.plusDark },
  Nutrición: { bg: Colors.partnerLight, text: Colors.partner }
};

export default function CategoryTag({ categoria }: CategoryTagProps) {
  const tokens = CATEGORY_TOKENS[categoria];
  return (
    <span className={styles.tag} style={{ backgroundColor: tokens.bg, color: tokens.text }}>
      {categoria}
    </span>
  );
}

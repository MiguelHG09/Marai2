import type { ReactNode } from 'react';
import { Colors } from '../../constants/colors';
import styles from './SectionHeading.module.css';

type SectionHeadingProps = {
  title: string;
  subtitle: ReactNode;
};

// Heading con Título + subtítulo centrado
export default function SectionHeading({ title, subtitle }: SectionHeadingProps) {
  return (
    <div className={styles.heading}>
      <h2 className={styles.title} style={{ color: Colors.textDarkWarm }}>
        {title}
      </h2>
      <p className={styles.subtitle} style={{ color: Colors.textMutedWarm }}>
        {subtitle}
      </p>
    </div>
  );
}

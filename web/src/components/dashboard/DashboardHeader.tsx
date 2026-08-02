import { ReactNode } from 'react';
import { Colors } from '../../constants/colors';
import styles from './DashboardHeader.module.css';

interface DashboardHeaderProps {
  title: string;
  planLabel?: string;
  actions?: ReactNode;
}

export default function DashboardHeader({ title, planLabel, actions }: DashboardHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.titleGroup}>
        <h1 className={styles.title} style={{ color: Colors.textDarkWarm }}>
          {title}
        </h1>
        {planLabel && (
          <p className={styles.subtitle} style={{ color: Colors.textSecondary }}>
            {planLabel}
          </p>
        )}
      </div>

      {actions && (
        <div className={styles.filters}>
          {actions}
        </div>
      )}
    </header>
  );
}

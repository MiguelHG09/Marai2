import { ReactNode } from 'react';
import { Colors } from '../../constants/colors';
import Button from '../common/Button';
import styles from './DashboardHeader.module.css';

interface DashboardHeaderProps {
  title: string;
  planLabel?: string;
  actions?: ReactNode;
}

export default function DashboardHeader({ title, planLabel = 'Premium', actions }: DashboardHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.titleGroup}>
        <h1 className={styles.title} style={{ color: Colors.textDarkWarm }}>
          {title}
        </h1>
        <span className={styles.badge} style={{ backgroundColor: Colors.plusDark, color: Colors.white }}>
          {planLabel}
        </span>
      </div>

      <div className={styles.filters}>
        {actions ?? (
          <>
            <button
              type="button"
              className={styles.filterButton}
              style={{
                backgroundColor: Colors.white,
                border: `1px solid ${Colors.border}`,
                color: Colors.textSecondary
              }}
            >
              Últimos 7 días
            </button>
            <button
              type="button"
              className={styles.filterButton}
              style={{
                backgroundColor: Colors.white,
                border: `1px solid ${Colors.border}`,
                color: Colors.textSecondary
              }}
            >
              Todos los servicios
            </button>
            <Button color="purple" variant="outline" size="sm">
              Exportar CSV
            </Button>
          </>
        )}
      </div>
    </header>
  );
}

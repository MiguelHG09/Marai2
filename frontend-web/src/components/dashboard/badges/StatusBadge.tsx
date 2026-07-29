import { Colors } from '../../../constants/colors';
import styles from './StatusBadge.module.css';

export type StatusKind = 'activo' | 'activa' | 'pausado' | 'borrador' | 'por-vencer' | 'finalizada' | 'pagado';

interface StatusToken {
  bg: string;
  text: string;
  label: string;
  dot?: boolean;
  outline?: boolean;
}

const STATUS_TOKENS: Record<StatusKind, StatusToken> = {
  activo: { bg: Colors.successLight, text: Colors.success, label: 'Activo', dot: true },
  activa: { bg: Colors.successLight, text: Colors.success, label: 'Activa', dot: true },
  pausado: { bg: Colors.divider, text: Colors.textMutedWarm, label: 'Pausado' },
  borrador: { bg: Colors.white, text: Colors.textMutedWarm, label: 'Borrador', outline: true },
  'por-vencer': { bg: Colors.warningLight, text: Colors.warning, label: 'Por vencer', dot: true },
  finalizada: { bg: Colors.divider, text: Colors.textMutedWarm, label: 'Finalizada' },
  pagado: { bg: Colors.successLight, text: Colors.success, label: 'Pagado' }
};

interface StatusBadgeProps {
  status: StatusKind;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const tokens = STATUS_TOKENS[status];

  return (
    <span
      className={styles.badge}
      style={{
        backgroundColor: tokens.bg,
        color: tokens.text,
        border: tokens.outline ? `1px solid ${Colors.borderWarm}` : 'none'
      }}
    >
      {tokens.dot && <span className={styles.dot} style={{ backgroundColor: tokens.text }} />}
      {tokens.label}
    </span>
  );
}

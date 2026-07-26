import { Colors } from '../../../constants/colors';
import styles from './FormFields.module.css';

interface ToggleFieldProps {
  title: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export default function ToggleField({ title, description, checked, onChange }: ToggleFieldProps) {
  return (
    <div className={styles.toggleRow}>
      <div className={styles.toggleText}>
        <span className={styles.toggleTitle} style={{ color: Colors.textDarkWarm }}>
          {title}
        </span>
        {description && (
          <span className={styles.toggleDescription} style={{ color: Colors.textMutedWarm }}>
            {description}
          </span>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={styles.switch}
        style={{ backgroundColor: checked ? Colors.primaryDark : Colors.borderWarm }}
        onClick={() => onChange(!checked)}
      >
        <span
          className={styles.switchKnob}
          style={{ transform: checked ? 'translateX(18px)' : 'translateX(0)' }}
        />
      </button>
    </div>
  );
}

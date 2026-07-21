import { Colors } from '../../constants/colors';
import styles from './StatsSection.module.css';

const STATS = [
  { value: '+500', label: 'Partners activos', color: Colors.primaryDark },
  { value: '12K+', label: 'Usuarios alcanzados', color: Colors.plusDark },
  { value: '94%', label: 'Satisfacción partners', color: Colors.partner },
  { value: '48h', label: 'Tiempo de activación', color: Colors.stateEstres },
];

// Stats — Figma nodo 21:131
export default function StatsSection() {
  return (
    <section
      className={styles.section}
      style={{ backgroundColor: Colors.background, borderColor: Colors.dividerWarm }}
    >
      <div className={styles.row}>
        {STATS.map((stat, index) => (
          <div key={stat.label} style={{ display: 'contents' }}>
            <div className={styles.stat}>
              <span className={styles.number} style={{ color: stat.color }}>
                {stat.value}
              </span>
              <span className={styles.label} style={{ color: Colors.textMutedWarm }}>
                {stat.label}
              </span>
            </div>
            {index < STATS.length - 1 && (
              <span className={styles.divider} style={{ backgroundColor: Colors.borderWarm }} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

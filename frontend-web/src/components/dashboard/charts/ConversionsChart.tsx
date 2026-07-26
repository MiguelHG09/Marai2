import { Colors } from '../../../constants/colors';
import { ServiceConversion } from '../../../types/dashboard.types';
import styles from './Charts.module.css';

interface ConversionsChartProps {
  data: ServiceConversion[];
}

export default function ConversionsChart({ data }: ConversionsChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  // Construye un conic-gradient a partir de los porcentajes acumulados —
  // evita traer una librería de charts solo para un donut.
  let cursor = 0;
  const segments = data.map((item) => {
    const start = cursor;
    const percent = (item.value / total) * 100;
    cursor += percent;
    return `${Colors[item.colorKey]} ${start}% ${cursor}%`;
  });

  return (
    <div className={styles.chartCard} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}` }}>
      <h3 className={styles.chartTitle} style={{ color: Colors.textDarkWarm }}>
        Conversiones por servicio
      </h3>

      <div className={styles.donutBody}>
        <div className={styles.donutChart} style={{ background: `conic-gradient(${segments.join(', ')})` }}>
          <div className={styles.donutHole} style={{ backgroundColor: Colors.white }}>
            <span className={styles.donutTotal} style={{ color: Colors.textDarkWarm }}>
              {total}
            </span>
            <span className={styles.donutLabel} style={{ color: Colors.textMuted }}>
              total
            </span>
          </div>
        </div>

        <ul className={styles.legend}>
          {data.map((item) => (
            <li key={item.id} className={styles.legendItem} style={{ color: Colors.textSecondary }}>
              <span className={styles.legendDot} style={{ backgroundColor: Colors[item.colorKey] }} />
              {item.label}
              <span className={styles.legendValue} style={{ color: Colors.textDarkWarm }}>
                {item.value}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

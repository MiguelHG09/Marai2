import { Colors } from '../../../constants/colors';
import { DayClick } from '../../../types/dashboard.types';
import styles from './Charts.module.css';

interface ClicksChartProps {
  data: DayClick[];
}

export default function ClicksChart({ data }: ClicksChartProps) {
  const max = Math.max(...data.map((d) => d.clicks), 1);

  return (
    <div className={styles.chartCard} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}` }}>
      <h3 className={styles.chartTitle} style={{ color: Colors.textDarkWarm }}>
        Clics por día
      </h3>

      <div className={styles.barsRow}>
        {data.map((item) => (
          <div key={item.day} className={styles.barColumn}>
            <div
              className={styles.bar}
              style={{
                height: `${(item.clicks / max) * 100}%`,
                backgroundColor: Colors.partner
              }}
              title={`${item.clicks} clics`}
            />
            <span className={styles.barLabel} style={{ color: Colors.textMutedWarm }}>
              {item.day}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

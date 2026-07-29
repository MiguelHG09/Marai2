import React from 'react';
import styles from './UserActivitySummary.module.css';

export default function UserActivitySummary() {
  const chartData = [
    { label: 'L', height: '60%' },
    { label: 'M', height: '70%' },
    { label: 'X', height: '65%' },
    { label: 'J', height: '75%' },
    { label: 'V', height: '85%' },
    { label: 'S', height: '55%' },
    { label: 'D', height: '60%' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h3 className={styles.title}>Resumen de actividad</h3>
        
        <h4 className={styles.subtitle}>USUARIOS ACTIVOS (SEMANA)</h4>
        <div className={styles.chartArea}>
          {chartData.map((d, i) => (
            <div key={i} className={styles.bar} style={{ height: d.height }}></div>
          ))}
        </div>
        <div className={styles.barLabels}>
          {chartData.map((d, i) => (
            <span key={i} className={styles.barLabel}>{d.label}</span>
          ))}
        </div>

        <div className={styles.metricRow}>
          <div className={styles.metricHeader}>
            <span className={styles.metricTitle}>Tasa de retención</span>
          </div>
          <div className={styles.metricValueContainer}>
            <span className={styles.metricValue}>89.4%</span>
            <span className={styles.metricChange}>+1.2%</span>
          </div>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: '89.4%' }}></div>
          </div>
        </div>

        <div className={styles.metricRow}>
          <div className={styles.metricHeader}>
            <span className={styles.metricTitle}>Conversión Reg → Prem</span>
          </div>
          <div className={styles.metricValueContainer}>
            <span className={styles.metricValue}>26.9%</span>
            <span className={styles.metricChange}>+5.4%</span>
          </div>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: '26.9%' }}></div>
          </div>
        </div>

      </div>

      <div className={styles.warningBox}>
        <div className={styles.warningIcon}>⚠️</div>
        <div className={styles.warningText}>
          <span className={styles.warningBold}>Recordatorio:</span> Los usuarios suspendidos no podrán acceder a sus historiales médicos hasta que su cuenta sea reactivada.
        </div>
      </div>
    </div>
  );
}

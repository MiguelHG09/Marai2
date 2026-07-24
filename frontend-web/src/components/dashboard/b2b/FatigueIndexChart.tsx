import React from 'react';
import styles from './FatigueIndexChart.module.css';

export default function FatigueIndexChart() {
  // Max scale is 10
  const data = [
    { name: 'UNITEC', value: 4.9 },
    { name: 'LogiHonduras', value: 5.5 },
    { name: 'Constructora HN', value: 3.1 },
    { name: 'Clínica Santa Fe', value: 6.8, alert: true },
    { name: 'Banco Atlántida', value: 4.2 },
  ];

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Índice de Fatiga promedio</h3>
      
      <div className={styles.chartArea}>
        {data.map((d, i) => (
          <div key={i} className={styles.barRow}>
            <div className={styles.label}>{d.name}</div>
            <div className={styles.barTrack}>
              <div 
                className={`${styles.barFill} ${d.alert ? styles.barFillAlert : ''}`} 
                style={{ width: `${(d.value / 10) * 100}%` }}
              />
              <span className={styles.value}>{d.value}</span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.xAxis}>
        <span className={styles.xMark}>0</span>
        <span className={styles.xMark}>5</span>
        <span className={styles.xMark}>10</span>
      </div>

      <div className={styles.alertBox} style={{ marginTop: '2rem' }}>
        <div className={styles.icon}>ℹ️</div>
        <div className={styles.text}>
          Valores consolidados por empresa. Los factores individuales de empleados son estrictamente privados.
        </div>
      </div>
    </div>
  );
}

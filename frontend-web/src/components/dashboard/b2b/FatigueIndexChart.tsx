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
        <div className={styles.icon}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        </div>
        <div className={styles.text}>
          Valores consolidados por empresa. Los factores individuales de empleados son estrictamente privados.
        </div>
      </div>
    </div>
  );
}

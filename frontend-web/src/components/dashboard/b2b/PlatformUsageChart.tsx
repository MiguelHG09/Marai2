import React from 'react';
import styles from './PlatformUsageChart.module.css';

export default function PlatformUsageChart() {
  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Uso de plataforma</h3>
      <div className={styles.subtitle}>Colaboradores activos esta semana</div>
      
      <div className={styles.chartContainer}>
        <div className={styles.donut}>
          <div className={styles.donutInner}>85%</div>
        </div>
        
        <div className={styles.legendArea}>
          <div>
            <div className={styles.legendItem} style={{ marginBottom: '0.75rem' }}>
              <div className={styles.legendLabel}>
                <div className={`${styles.dot} ${styles.dotActive}`}></div>
                Activos
              </div>
              <div className={styles.legendValue}>1,987</div>
            </div>
            
            <div className={styles.legendItem}>
              <div className={styles.legendLabel}>
                <div className={`${styles.dot} ${styles.dotInactive}`}></div>
                Inactivos
              </div>
              <div className={styles.legendValue}>353</div>
            </div>
          </div>
          
          <div className={styles.trend}>
            ↑ +12% vs semana pasada
          </div>
        </div>
      </div>
    </div>
  );
}

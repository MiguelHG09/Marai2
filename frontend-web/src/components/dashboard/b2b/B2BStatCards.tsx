import React from 'react';
import styles from './B2BStatCards.module.css';

export default function B2BStatCards() {
  const stats = [
    { title: 'Empresas Activas', value: '48', icon: '⚙️', iconClass: styles.iconBlue },
    { title: 'Licencias Totales', value: '2,340', icon: '💊', iconClass: styles.iconPurple },
    { title: 'Colaboradores Activos', value: '1,987', icon: '🏢', iconClass: styles.iconGreen },
    { title: 'Por Renovar', value: '6', icon: '⚠️', iconClass: styles.iconWarning, titleClass: styles.titleWarning },
  ];

  return (
    <div className={styles.grid}>
      {stats.map((stat, idx) => (
        <div key={idx} className={styles.card}>
          <div className={styles.content}>
            <span className={`${styles.title} ${stat.titleClass || ''}`}>{stat.title}</span>
            <div className={styles.valueContainer}>
              <span className={styles.value}>{stat.value}</span>
            </div>
          </div>
          <div className={`${styles.icon} ${stat.iconClass}`}>{stat.icon}</div>
        </div>
      ))}
    </div>
  );
}

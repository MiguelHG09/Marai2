import React from 'react';
import styles from './PartnerStatCards.module.css';

export default function PartnerStatCards() {
  const stats = [
    { title: 'Partners Activos', value: '127', icon: '🏢', iconClass: styles.iconActive },
    { title: 'Solicitudes Pendientes', value: '14', icon: '⚠️', iconClass: styles.iconPending },
    { title: 'QRs Canjeados Total', value: '8,432', icon: '⚙️', iconClass: styles.iconQrs },
    { title: 'Comisiones Generadas', value: 'L250,000', icon: '💊', iconClass: styles.iconCommissions },
  ];

  return (
    <div className={styles.grid}>
      {stats.map((stat, idx) => (
        <div key={idx} className={styles.card}>
          <div className={styles.content}>
            <span className={styles.title}>{stat.title}</span>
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

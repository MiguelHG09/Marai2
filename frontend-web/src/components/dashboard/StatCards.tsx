import React from 'react';
import styles from './StatCards.module.css';

export default function StatCards() {
  const stats = [
    { title: 'Usuarios Activos', value: '14,283', icon: '⚙️', iconClass: styles.iconUsers, subtext: '' },
    { title: 'Suscripciones B2C', value: '3,847', icon: '💊', iconClass: styles.iconSubs, subtext: '$4.99/mes', subClass: styles.subtext },
    { title: 'Partners Activos', value: '127', icon: '🤝', iconClass: styles.iconPartners, subtext: '' },
    { title: 'Empresas B2B', value: '48', icon: '🏢', iconClass: styles.iconB2B, subtext: '' },
    { title: 'QRs Canjeados', value: '312', icon: '📈', iconClass: styles.iconQrs, subtext: 'Hoy', subClass: styles.subtextNeutral },
    { title: 'Ingresos Mes', value: 'L450,000', icon: '💰', iconClass: styles.iconMoney, subtext: '↑ +12.5%', subClass: styles.subtext },
  ];

  return (
    <div className={styles.grid}>
      {stats.map((stat, idx) => (
        <div key={idx} className={styles.card}>
          <div className={styles.header}>
            <span className={styles.title}>{stat.title}</span>
            <div className={`${styles.icon} ${stat.iconClass}`}>{stat.icon}</div>
          </div>
          <div className={styles.value}>{stat.value}</div>
          {stat.subtext && <div className={stat.subClass}>{stat.subtext}</div>}
        </div>
      ))}
    </div>
  );
}

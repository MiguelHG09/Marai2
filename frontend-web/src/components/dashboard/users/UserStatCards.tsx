import React from 'react';
import styles from './UserStatCards.module.css';

export default function UserStatCards() {
  const stats = [
    { title: 'Total Usuarios', value: '14,283', icon: '⚙️', iconClass: styles.iconTotal },
    { title: 'Usuarios Premium', value: '3,847', icon: '💊', iconClass: styles.iconPremium },
    { title: 'Usuarios Regulares', value: '10,436', icon: '⚙️', iconClass: styles.iconRegular },
    { title: 'Nuevos Este Mes', value: '284', subtext: '↑ 12%', icon: '📈', iconClass: styles.iconNew },
  ];

  return (
    <div className={styles.grid}>
      {stats.map((stat, idx) => (
        <div key={idx} className={styles.card}>
          <div className={styles.content}>
            <span className={styles.title}>{stat.title}</span>
            <div className={styles.valueContainer}>
              <span className={styles.value}>{stat.value}</span>
              {stat.subtext && <span className={styles.subtext}>{stat.subtext}</span>}
            </div>
          </div>
          <div className={`${styles.icon} ${stat.iconClass}`}>{stat.icon}</div>
        </div>
      ))}
    </div>
  );
}

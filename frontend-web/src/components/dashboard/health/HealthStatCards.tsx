import React from 'react';
import styles from './HealthStatCards.module.css';

export default function HealthStatCards() {
  const stats = [
    { title: 'Total Enfermedades', value: '1,428', icon: '⚙️', iconClass: styles.iconDiseases },
    { title: 'Total Medicamentos', value: '5,892', icon: '💊', iconClass: styles.iconMeds },
    { title: 'Patologías Críticas', value: '342', icon: '⚠️', iconClass: styles.iconCritical },
    { title: 'Discapacidades Reg.', value: '89', icon: '♿', iconClass: styles.iconDisabilities },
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

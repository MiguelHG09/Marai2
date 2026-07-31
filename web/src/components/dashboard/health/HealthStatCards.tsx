import React, { useEffect, useState } from 'react';
import styles from './HealthStatCards.module.css';
import { healthService } from '../../../services/healthService';

export default function HealthStatCards() {
  const [metrics, setMetrics] = useState({ totalDiseases: 0, totalMedications: 0, totalDisabilities: 0 });

  useEffect(() => {
    healthService.getHealthMetrics().then(setMetrics);
  }, []);

  const stats = [
    { title: 'Total Enfermedades', value: metrics.totalDiseases > 0 ? metrics.totalDiseases.toLocaleString() : '...', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>, iconClass: styles.iconDiseases },
    { title: 'Total Medicamentos', value: metrics.totalMedications > 0 ? metrics.totalMedications.toLocaleString() : '...', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="6" width="16" height="12" rx="6" ry="6"></rect><line x1="12" y1="6" x2="12" y2="18"></line></svg>, iconClass: styles.iconMeds },
    { title: 'Total Discapacidades', value: metrics.totalDisabilities > 0 ? metrics.totalDisabilities.toLocaleString() : '...', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="7" r="4"></circle><path d="M5.5 21v-2a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4v2"></path></svg>, iconClass: styles.iconDisabilities },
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

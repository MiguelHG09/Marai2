import React, { useEffect, useState } from 'react';
import styles from './StatCards.module.css';
import { adminService, DashboardMetrics } from '../../services/adminService';

export default function StatCards() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    adminService.getDashboardMetrics().then(setMetrics);
  }, []);

  const stats = [
    { title: 'Usuarios Activos', value: metrics ? metrics.cards.total_users.toLocaleString() : '...', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>, iconClass: styles.iconUsers, subtext: '' },
    { title: 'Partners Activos', value: metrics ? metrics.cards.total_partners.toLocaleString() : '...', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>, iconClass: styles.iconPartners, subtext: '' },
    { title: 'QRs Canjeados', value: metrics ? metrics.cards.qrs_scanned.toLocaleString() : '...', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>, iconClass: styles.iconQrs, subtext: 'Total histórico', subClass: styles.subtextNeutral },
    { title: 'Servicios Activos', value: metrics ? metrics.cards.active_services.toLocaleString() : '...', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>, iconClass: styles.iconMoney, subtext: 'En Plataforma', subClass: styles.subtextNeutral },
    { title: 'Ingresos', value: metrics ? `L${metrics.cards.monthly_revenue.toLocaleString()}` : '...', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>, iconClass: styles.iconMoney, subtext: 'Comisiones', subClass: styles.subtextPositive },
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

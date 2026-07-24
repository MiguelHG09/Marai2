import React from 'react';
import styles from './StatCards.module.css';

export default function StatCards() {
  const stats = [
    { title: 'Usuarios Activos', value: '14,283', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>, iconClass: styles.iconUsers, subtext: '' },
    { title: 'Suscripciones B2C', value: '3,847', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>, iconClass: styles.iconSubs, subtext: '$4.99/mes', subClass: styles.subtext },
    { title: 'Partners Activos', value: '127', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>, iconClass: styles.iconPartners, subtext: '' },
    { title: 'Empresas B2B', value: '48', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>, iconClass: styles.iconB2B, subtext: '' },
    { title: 'QRs Canjeados', value: '312', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>, iconClass: styles.iconQrs, subtext: 'Hoy', subClass: styles.subtextNeutral },
    { title: 'Ingresos Mes', value: 'L450,000', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>, iconClass: styles.iconMoney, subtext: '↑ +12.5%', subClass: styles.subtext },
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

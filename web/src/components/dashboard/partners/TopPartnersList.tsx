import React from 'react';
import styles from './TopPartnersList.module.css';

const topPartners = [
  { name: 'PowerZone', category: 'Crossfit', qrs: '1,240', comm: '2%', avatarClass: styles.avatar1, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 10v4"></path><path d="M18 10v4"></path><path d="M2 12h20"></path><path d="M2 9v6"></path><path d="M22 9v6"></path></svg> },
  { name: 'Raw & Wild', category: 'Alimentación', qrs: '982', comm: '5%', avatarClass: styles.avatar2, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg> },
  { name: 'Aqua Healing', category: 'Bienestar', qrs: '850', comm: '2%', avatarClass: styles.avatar3, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg> },
  { name: 'FocusMind', category: 'Salud Mental', qrs: '720', comm: '5%', avatarClass: styles.avatar4, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg> },
  { name: 'BioMarket', category: 'Retail', qrs: '640', comm: '2%', avatarClass: styles.avatar5, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg> },
];

export default function TopPartnersList() {
  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Partners Activos Destacados</h3>
      
      <div className={styles.list}>
        {topPartners.map((p, i) => (
          <div key={i} className={styles.item}>
            <div className={styles.info}>
              <div className={`${styles.avatar} ${p.avatarClass}`}>
                {p.icon}
              </div>
              <div className={styles.details}>
                <span className={styles.name}>{p.name}</span>
                <span className={styles.category}>{p.category}</span>
              </div>
            </div>
            
            <div className={styles.stats}>
              <span className={styles.qrs}>{p.qrs} QRs</span>
              <span className={styles.commissionBadge}>{p.comm} Com.</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

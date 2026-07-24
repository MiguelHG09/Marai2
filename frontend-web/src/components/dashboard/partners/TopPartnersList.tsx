import React from 'react';
import styles from './TopPartnersList.module.css';

const topPartners = [
  { name: 'PowerZone', category: 'Crossfit', qrs: '1,240', comm: '2%', avatarClass: styles.avatar1, icon: '🏋️' },
  { name: 'Raw & Wild', category: 'Alimentación', qrs: '982', comm: '5%', avatarClass: styles.avatar2, icon: '🥗' },
  { name: 'Aqua Healing', category: 'Bienestar', qrs: '850', comm: '2%', avatarClass: styles.avatar3, icon: '💧' },
  { name: 'FocusMind', category: 'Salud Mental', qrs: '720', comm: '5%', avatarClass: styles.avatar4, icon: '🧠' },
  { name: 'BioMarket', category: 'Retail', qrs: '640', comm: '2%', avatarClass: styles.avatar5, icon: '🛒' },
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

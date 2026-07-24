import React from 'react';
import styles from './PartnerTabs.module.css';

export default function PartnerTabs() {
  return (
    <div className={styles.container}>
      <div className={styles.tabs}>
        <button className={`${styles.tab} ${styles.tabActive}`}>Todos</button>
        <button className={styles.tab}>Activos</button>
        <button className={`${styles.tab} ${styles.tabSpecial}`}>Enviar solicitud</button>
        <button className={styles.tab}>Suspendidos</button>
        <button className={styles.tab}>Rechazados</button>
      </div>
      <button className={styles.exportBtn} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
        Exportar
      </button>
    </div>
  );
}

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
      <button className={styles.exportBtn}>
        🔍 Exportar
      </button>
    </div>
  );
}

import React from 'react';
import styles from './PartnerMainTable.module.css';

export default function PartnerMainTable() {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Todos los Partners</h3>
      </div>
      
      {/* Visual Header as in the Mockup */}
      <div className={styles.tableHeaderRow}>
        <div className={styles.col}>ID</div>
        <div className={styles.col}>Negocio</div>
        <div className={styles.col}>Rubro</div>
        <div className={styles.col}>Plan</div>
        <div className={styles.col}>QRs</div>
        <div className={styles.col}>Comisión</div>
        <div className={styles.col}>Estado</div>
        <div className={styles.col}>Acciones</div>
      </div>
      
      {/* Empty space below it since mockup shows blocks instead of rows */}
    </div>
  );
}

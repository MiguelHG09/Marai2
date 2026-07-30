import React from 'react';
import styles from './SeverityAlert.module.css';

export default function SeverityAlert() {
  return (
    <div className={styles.alertBox}>
      <div className={styles.icon}>⚠️</div>
      <div className={styles.text}>
        <span className={styles.bold}>Recuerda:</span> Los pesos de severidad asignados aquí son procesados exclusivamente por el <span className={styles.link}>Modelo I de IA</span>. Nunca se muestran valores numéricos al usuario final para evitar estrés clínico; el sistema solo los utiliza para priorizar alertas proactivas.
      </div>
    </div>
  );
}

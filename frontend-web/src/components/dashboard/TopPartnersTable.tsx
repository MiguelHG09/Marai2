import React from 'react';
import styles from './TopPartnersTable.module.css';

export default function TopPartnersTable() {
  const partners = [
    { rank: '01', name: 'Farmacia Salud Vital', category: 'Farmacia', qrs: '1,240', commission: 'L.9000' },
    { rank: '02', name: 'Clínica del Sol', category: 'Medicina Prepaga', qrs: '980', commission: 'L.8000' },
    { rank: '03', name: 'Laboratorios Beta', category: 'Análisis Clínicos', qrs: '850', commission: 'L.7500' },
    { rank: '04', name: 'Centro Kinesiología Sur', category: 'Rehabilitación', qrs: '640', commission: 'L.2000' },
  ];

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Top Partners por conversión QR</h3>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>Rank</th>
            <th className={styles.th}>Partner</th>
            <th className={styles.th}>Rubro</th>
            <th className={styles.th}>QRs Canjeados</th>
            <th className={styles.th}>Comisión</th>
          </tr>
        </thead>
        <tbody>
          {partners.map((p, idx) => (
            <tr key={idx} className={styles.tr}>
              <td className={`${styles.td} ${styles.rank}`}>{p.rank}</td>
              <td className={`${styles.td} ${styles.partnerName}`}>{p.name}</td>
              <td className={`${styles.td} ${styles.category}`}>{p.category}</td>
              <td className={`${styles.td} ${styles.qrs}`}>{p.qrs}</td>
              <td className={`${styles.td} ${styles.commission}`}>{p.commission}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

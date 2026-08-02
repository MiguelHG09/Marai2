import React, { useEffect, useState } from 'react';
import styles from './TopPartnersTable.module.css';
import { adminService } from '../../services/adminService';

export default function TopPartnersTable() {
  const [partners, setPartners] = useState<any[]>([]);

  useEffect(() => {
    adminService.getDashboardMetrics().then(data => {
      if (data && data.top_partners && data.top_partners.length > 0) {
        setPartners(data.top_partners.map((p, idx) => ({
          rank: `0${idx + 1}`.slice(-2),
          name: p.name,
          category: p.category,
          qrs: p.qrs.toLocaleString(),
          commission: `L.${p.commission.toLocaleString()}`
        })));
      } else {
        setPartners([
          { rank: '01', name: 'Sin Datos Aún', category: '-', qrs: '0', commission: 'L.0' }
        ]);
      }
    });
  }, []);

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

import React, { useEffect, useState } from 'react';
import styles from './TopPartnersTable.module.css';
import { adminService } from '../../services/adminService';

export default function TopPartnersTable() {
  const [partners, setPartners] = useState<any[]>([]);

  useEffect(() => {
    adminService.getTopPartners().then(data => {
      // Si la BD está vacía, mostramos los hardcodeados por ahora como demo
      if (data && data.length > 0) {
        setPartners(data.map((p, idx) => ({
          rank: `0${idx + 1}`.slice(-2),
          name: p.company_name,
          category: p.business_type || 'General',
          qrs: '0',
          commission: 'L.0'
        })));
      } else {
        setPartners([
          { rank: '01', name: 'Farmacia Salud Vital', category: 'Farmacia', qrs: '1,240', commission: 'L.9000' },
          { rank: '02', name: 'Clínica del Sol', category: 'Medicina Prepaga', qrs: '980', commission: 'L.8000' },
          { rank: '03', name: 'Laboratorios Beta', category: 'Análisis Clínicos', qrs: '850', commission: 'L.7500' },
          { rank: '04', name: 'Centro Kinesiología Sur', category: 'Rehabilitación', qrs: '640', commission: 'L.2000' },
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

import React from 'react';
import styles from './PendingRequestsList.module.css';

const pendingRequests = [
  { name: 'FitLife Gym', category: 'Gimnasio', plan: 'Freemium', date: '28/05/2025' },
  { name: 'Verde & Sano', category: 'Comida saludable', plan: 'Premium', date: '27/05/2025' },
  { name: 'Zen Studio', category: 'Yoga/Meditación', plan: 'Freemium', date: '26/05/2025' },
  { name: 'MindSpace', category: 'Terapia psicológica', plan: 'Premium', date: '25/05/2025' },
];

export default function PendingRequestsList() {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Solicitudes Pendientes de Aprobación</h3>
        <span className={styles.badge}>14 por revisar</span>
      </div>
      
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>Negocio</th>
            <th className={styles.th}>Rubro</th>
            <th className={styles.th}>Plan</th>
            <th className={styles.th}>Fecha Solicitud</th>
            <th className={styles.th}></th>
          </tr>
        </thead>
        <tbody>
          {pendingRequests.map((req, i) => (
            <tr key={i} className={styles.tr}>
              <td className={styles.td}>
                <span className={styles.nameText}>{req.name}</span>
              </td>
              <td className={styles.td}>
                <span className={styles.categoryText}>{req.category}</span>
              </td>
              <td className={styles.td}>
                <span className={`${styles.planBadge} ${req.plan === 'Premium' ? styles.planBadgePremium : ''}`}>
                  {req.plan}
                </span>
              </td>
              <td className={styles.td}>
                <span className={styles.dateText}>{req.date}</span>
              </td>
              <td className={styles.td}>
                <div className={styles.actions}>
                  <button className={styles.btnApprove}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    Aprobar
                  </button>
                  <button className={styles.btnReject}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    Cancelar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

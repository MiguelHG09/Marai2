import React from 'react';
import styles from './PathologyTable.module.css';

const mockPathologies = [
  { id: '#EF-001', name: 'Diabetes Mellitus Tipo 2', type: 'Crónica', severity: 72, meds: 'Metformina, Insulina', status: 'Activo' },
  { id: '#EF-002', name: 'Hipertensión Arterial', type: 'Cardiovascular', severity: 45, meds: 'Enalapril, Losartán', status: 'Activo' },
  { id: '#EF-003', name: 'Asma Bronquial', type: 'Respiratoria', severity: 88, meds: 'Salbutamol', status: 'Activo' },
  { id: '#EF-004', name: 'Artritis Reumatoide', type: 'Inmune', severity: 65, meds: 'Metotrexato', status: 'Inactivo' },
];

function getSeverityColor(severity: number) {
  if (severity >= 80) return '#EF4444'; // Rojo (Crítico)
  if (severity >= 60) return '#F59E0B'; // Ámbar (Alerta)
  return '#10B981'; // Verde (Moderado)
}

export default function PathologyTable() {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h3 className={styles.title}>Enfermedades & Discapacidades</h3>
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${styles.tabActive}`}>Enfermedades</button>
            <button className={styles.tab}>Discapacidades</button>
          </div>
        </div>
        <button className={styles.newBtn}>+ Nueva Patología</button>
      </div>
      
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>ID</th>
            <th className={styles.th}>Nombre</th>
            <th className={styles.th}>Tipo</th>
            <th className={styles.th} style={{ width: '150px' }}>Severidad (IA)</th>
            <th className={styles.th}>Medicamentos</th>
            <th className={styles.th}>Estado</th>
            <th className={styles.th}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {mockPathologies.map((p, i) => (
            <tr key={i} className={styles.tr}>
              <td className={`${styles.td} ${styles.idText}`}>{p.id}</td>
              <td className={`${styles.td} ${styles.nameText}`}>{p.name}</td>
              <td className={`${styles.td} ${styles.typeText}`}>{p.type}</td>
              <td className={styles.td}>
                <div className={styles.severityContainer}>
                  <div className={styles.severityBarBg}>
                    <div 
                      className={styles.severityBarFill} 
                      style={{ width: `${p.severity}%`, backgroundColor: getSeverityColor(p.severity) }}
                    />
                  </div>
                  <span className={styles.severityValue}>{p.severity}</span>
                </div>
              </td>
              <td className={`${styles.td} ${styles.medsText}`}>{p.meds}</td>
              <td className={styles.td}>
                <span className={`${styles.statusBadge} ${p.status === 'Activo' ? styles.statusActive : styles.statusInactive}`}>
                  {p.status}
                </span>
              </td>
              <td className={styles.td}>
                <div className={styles.actions}>
                  <button className={styles.actionBtn}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </button>
                  <button className={styles.actionBtn}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                  <button className={styles.actionBtn}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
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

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
                  <button className={styles.actionBtn}>✏️</button>
                  <button className={styles.actionBtn}>🗑️</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

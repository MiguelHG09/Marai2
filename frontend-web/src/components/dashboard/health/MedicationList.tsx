import React from 'react';
import styles from './MedicationList.module.css';

const mockMeds = [
  { name: 'Metformina', desc: 'Tableta 850mg', pathology: 'Diabetes' },
  { name: 'Losartán', desc: 'Cápsula 50mg', pathology: 'Hipertensión' },
  { name: 'Salbutamol', desc: 'Inhalador', pathology: 'Asma' },
  { name: 'Ibuprofeno', desc: 'Jarabe', pathology: 'Gral.' },
];

export default function MedicationList() {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Medicamentos</h3>
        <button className={styles.newBtn}>+ Nuevo</button>
      </div>
      
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>Medicamento</th>
            <th className={styles.th}>Patología</th>
            <th className={styles.th} style={{ textAlign: 'right' }}>Ac.</th>
          </tr>
        </thead>
        <tbody>
          {mockMeds.map((m, i) => (
            <tr key={i} className={styles.tr}>
              <td className={styles.td}>
                <span className={styles.medName}>{m.name}</span>
                <span className={styles.medDesc}>{m.desc}</span>
              </td>
              <td className={`${styles.td} ${styles.pathology}`}>{m.pathology}</td>
              <td className={styles.td} style={{ textAlign: 'right' }}>
                <button className={styles.actionBtn}>⋮</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={styles.footer}>
        <a href="#" className={styles.footerLink}>Ver catálogo completo de medicamentos →</a>
      </div>
    </div>
  );
}

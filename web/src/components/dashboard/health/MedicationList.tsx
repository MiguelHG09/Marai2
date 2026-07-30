import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './MedicationList.module.css';
import { healthService, Medication } from '../../../services/healthService';
import MedicationModal from './MedicationModal';

export default function MedicationList() {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    healthService.getMedications().then(data => {
      setMeds(data.slice(0, 10)); // Mostrar los últimos 10
    });
  }, []);

  const handleSuccess = (newMed: Medication) => {
    setMeds([newMed, ...meds].slice(0, 10));
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Medicamentos</h3>
        <button className={styles.newBtn} onClick={() => setIsModalOpen(true)}>+ Nuevo</button>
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
          {meds.length > 0 ? meds.map((m, i) => (
            <tr key={i} className={styles.tr}>
              <td className={styles.td}>
                <span className={styles.medName}>{m.name}</span>
                <span className={styles.medDesc}>General</span>
              </td>
              <td className={`${styles.td} ${styles.pathology}`}>Patología ID: {m.disease_id || '-'}</td>
              <td className={styles.td} style={{ textAlign: 'right' }}>
                <button className={styles.actionBtn}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                </button>
              </td>
            </tr>
          )) : (
            <tr><td colSpan={3} className={styles.td} style={{ textAlign: 'center', padding: '1rem' }}>Cargando datos...</td></tr>
          )}
        </tbody>
      </table>

      <div className={styles.footer}>
        <Link to="/admin/salud/medicamentos" className={styles.footerLink}>Ver catálogo completo de medicamentos →</Link>
      </div>

      <MedicationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handleSuccess} 
      />
    </div>
  );
}

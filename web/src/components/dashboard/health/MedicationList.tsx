import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './MedicationList.module.css';
import { healthService, Medication } from '../../../services/healthService';
import { useAuth } from '../../../context/AuthContext';
import MedicationModal from './MedicationModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const DRAFT_KEY = 'marai_medicationList_medicationDraft';

export default function MedicationList() {
  const { user } = useAuth();
  const [meds, setMeds] = useState<Medication[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(() => !!sessionStorage.getItem(DRAFT_KEY));
  const [editingRecord, setEditingRecord] = useState<Medication | null>(() => {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw).originalRecord || null;
    } catch {
      return null;
    }
  });
  const [deletingRecord, setDeletingRecord] = useState<Medication | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    healthService.getMedications().then(data => {
      setMeds(data.slice(0, 10));
    });
  }, []);

  const handleModalSuccess = (record: Medication) => {
    const isEdit = !!editingRecord;
    setMeds(prev => isEdit
      ? prev.map(m => m.id === record.id ? record : m)
      : [record, ...prev].slice(0, 10));
    setEditingRecord(null);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingRecord(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingRecord || !user) return;
    setIsDeleting(true);
    try {
      await healthService.softDeleteMedication(deletingRecord.id, user.id, deletingRecord);
      setMeds(prev => prev.filter(m => m.id !== deletingRecord.id));
      setDeletingRecord(null);
    } catch (err) {
      console.error('Error al eliminar el medicamento:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Medicamentos</h3>
        <button className={styles.newBtn} onClick={() => { setEditingRecord(null); setIsModalOpen(true); }}>+ Nuevo</button>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>Medicamento</th>
            <th className={styles.th}>Categoría</th>
            <th className={styles.th} style={{ textAlign: 'right' }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {meds.length > 0 ? meds.map((m, i) => (
            <tr key={i} className={styles.tr}>
              <td className={styles.td}>
                <span className={styles.medName}>{m.name}</span>
              </td>
              <td className={`${styles.td} ${styles.pathology}`}>{m.medication_type || 'General'}</td>
              <td className={styles.td} style={{ textAlign: 'right' }}>
                <div className={styles.actions}>
                  <button
                    className={styles.actionBtn}
                    title="Editar"
                    onClick={() => { setEditingRecord(m); setIsModalOpen(true); }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </button>
                  <button
                    className={styles.actionBtn}
                    title="Eliminar"
                    onClick={() => setDeletingRecord(m)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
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
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        recordToEdit={editingRecord}
        draftKey={DRAFT_KEY}
      />

      <ConfirmDeleteModal
        isOpen={!!deletingRecord}
        title="Eliminar Medicamento"
        message={`¿Confirmas que deseas eliminar "${deletingRecord?.name}"? El registro dejará de mostrarse en la app, pero se conserva en la base de datos para no afectar los perfiles de usuarios que ya lo tengan asociado.`}
        isLoading={isDeleting}
        onCancel={() => setDeletingRecord(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

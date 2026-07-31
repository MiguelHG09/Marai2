import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './PathologyTable.module.css';
import { healthService, Disease, Disability } from '../../../services/healthService';
import { useAuth } from '../../../context/AuthContext';
import DiseaseModal from './DiseaseModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';

function getSeverityColor(severity: number) {
  if (severity >= 80) return '#EF4444'; 
  if (severity >= 60) return '#F59E0B'; 
  return '#10B981'; 
}

const ACTIVE_TAB_KEY = 'marai_pathologyTable_activeTab';
const DRAFT_KEY = 'marai_pathologyTable_diseaseDraft';

export default function PathologyTable() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'Enfermedades' | 'Discapacidades'>(() => {
    const stored = sessionStorage.getItem(ACTIVE_TAB_KEY);
    return stored === 'Discapacidades' ? 'Discapacidades' : 'Enfermedades';
  });
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [disabilities, setDisabilities] = useState<Disability[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(() => !!sessionStorage.getItem(DRAFT_KEY));
  const [editingRecord, setEditingRecord] = useState<Disease | Disability | null>(() => {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw).originalRecord || null;
    } catch {
      return null;
    }
  });
  const [deletingRecord, setDeletingRecord] = useState<Disease | Disability | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    healthService.getDiseases().then(data => {
      setDiseases(data.slice(0, 10));
    });
    healthService.getDisabilities().then(data => {
      setDisabilities(data.slice(0, 10));
    });
  }, []);

  useEffect(() => {
    sessionStorage.setItem(ACTIVE_TAB_KEY, activeTab);
  }, [activeTab]);

  const handleModalSuccess = (record: any) => {
    const isEdit = !!editingRecord;
    if (activeTab === 'Enfermedades') {
      setDiseases(prev => isEdit
        ? prev.map(d => d.id === record.id ? record : d)
        : [record, ...prev].slice(0, 10));
    } else {
      setDisabilities(prev => isEdit
        ? prev.map(d => d.id === record.id ? record : d)
        : [record, ...prev].slice(0, 10));
    }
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
      if (activeTab === 'Enfermedades') {
        await healthService.softDeleteDisease(deletingRecord.id, user.id, deletingRecord);
        setDiseases(prev => prev.filter(d => d.id !== deletingRecord.id));
      } else {
        await healthService.softDeleteDisability(deletingRecord.id, user.id, deletingRecord);
        setDisabilities(prev => prev.filter(d => d.id !== deletingRecord.id));
      }
      setDeletingRecord(null);
    } catch (err) {
      console.error('Error al eliminar el registro:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const currentData = activeTab === 'Enfermedades' ? diseases : disabilities;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h3 className={styles.title}>Enfermedades & Discapacidades</h3>
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === 'Enfermedades' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('Enfermedades')}
            >
              Enfermedades
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'Discapacidades' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('Discapacidades')}
            >
              Discapacidades
            </button>
          </div>
        </div>
        <button className={styles.newBtn} onClick={() => { setEditingRecord(null); setIsModalOpen(true); }}>
          + {activeTab === 'Enfermedades' ? 'Nueva Patología' : 'Nueva Discapacidad'}
        </button>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>ID</th>
            <th className={styles.th}>Nombre</th>
            <th className={styles.th}>Tipo</th>
            <th className={styles.th} style={{ width: '150px' }}>Severidad (IA)</th>
            <th className={styles.th}>Estado</th>
            <th className={styles.th}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {currentData.length > 0 ? currentData.map((p, i) => (
            <tr key={i} className={styles.tr}>
              <td className={`${styles.td} ${styles.idText}`}>#{p.id.toString().padStart(3, '0')}</td>
              <td className={`${styles.td} ${styles.nameText}`}>{p.name}</td>
              <td className={`${styles.td} ${styles.typeText}`}>General</td>
              <td className={styles.td}>
                <div className={styles.severityContainer}>
                  <div className={styles.severityBarBg}>
                    <div
                      className={styles.severityBarFill}
                      style={{ width: `${(p.severity_weight || 1) * 10}%`, backgroundColor: getSeverityColor((p.severity_weight || 1) * 10) }}
                    />
                  </div>
                  <span className={styles.severityValue}>{p.severity_weight || 1}</span>
                </div>
              </td>
              <td className={styles.td}>
                <span className={`${styles.statusBadge} ${styles.statusActive}`}>
                  Activo
                </span>
              </td>
              <td className={styles.td}>
                <div className={styles.actions}>
                  <button
                    className={styles.actionBtn}
                    title="Editar"
                    onClick={() => { setEditingRecord(p); setIsModalOpen(true); }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </button>
                  <button
                    className={styles.actionBtn}
                    title="Eliminar"
                    onClick={() => setDeletingRecord(p)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              </td>
            </tr>
          )) : (
            <tr><td colSpan={6} className={styles.td} style={{ textAlign: 'center', padding: '2rem' }}>Cargando datos...</td></tr>
          )}
        </tbody>
      </table>

      <div className={styles.footer}>
        <Link to="/admin/salud/patologias" className={styles.footerLink}>
          Ver catálogo completo de enfermedades y discapacidades →
        </Link>
      </div>

      <DiseaseModal
        isOpen={isModalOpen}
        type={activeTab === 'Enfermedades' ? 'disease' : 'disability'}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        recordToEdit={editingRecord}
        draftKey={DRAFT_KEY}
      />

      <ConfirmDeleteModal
        isOpen={!!deletingRecord}
        title={`Eliminar ${activeTab === 'Enfermedades' ? 'Patología' : 'Discapacidad'}`}
        message={`¿Confirmas que deseas eliminar "${deletingRecord?.name}"? El registro dejará de mostrarse en la app, pero se conserva en la base de datos para no afectar los perfiles de usuarios que ya lo tengan asociado.`}
        isLoading={isDeleting}
        onCancel={() => setDeletingRecord(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

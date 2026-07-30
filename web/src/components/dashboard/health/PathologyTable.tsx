import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './PathologyTable.module.css';
import { healthService, Disease, Disability } from '../../../services/healthService';
import DiseaseModal from './DiseaseModal';

function getSeverityColor(severity: number) {
  if (severity >= 80) return '#EF4444'; // Rojo (Crítico)
  if (severity >= 60) return '#F59E0B'; // Ámbar (Alerta)
  return '#10B981'; // Verde (Moderado)
}

export default function PathologyTable() {
  const [activeTab, setActiveTab] = useState<'Enfermedades' | 'Discapacidades'>('Enfermedades');
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [disabilities, setDisabilities] = useState<Disability[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    healthService.getDiseases().then(data => {
      setDiseases(data.slice(0, 10)); // Limit to 10
    });
    healthService.getDisabilities().then(data => {
      setDisabilities(data.slice(0, 10));
    });
  }, []);

  const handleSuccess = (newRecord: any) => {
    if (activeTab === 'Enfermedades') {
      setDiseases([newRecord, ...diseases].slice(0, 10));
    } else {
      setDisabilities([newRecord, ...disabilities].slice(0, 10));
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
        <button className={styles.newBtn} onClick={() => setIsModalOpen(true)}>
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
            <th className={styles.th}>Medicamentos</th>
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
              <td className={`${styles.td} ${styles.medsText}`}>-</td>
              <td className={styles.td}>
                <span className={`${styles.statusBadge} ${styles.statusActive}`}>
                  Activo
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
          )) : (
            <tr><td colSpan={7} className={styles.td} style={{ textAlign: 'center', padding: '2rem' }}>Cargando datos...</td></tr>
          )}
        </tbody>
      </table>

      <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #E5E7EB', textAlign: 'center' }}>
        <Link to="/admin/salud/patologias" style={{ color: '#0F172A', textDecoration: 'none', fontWeight: 500, fontSize: '0.875rem' }}>
          Ver catálogo completo de enfermedades y discapacidades →
        </Link>
      </div>

      <DiseaseModal 
        isOpen={isModalOpen} 
        type={activeTab === 'Enfermedades' ? 'disease' : 'disability'}
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handleSuccess} 
      />
    </div>
  );
}

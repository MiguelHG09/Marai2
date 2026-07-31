import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import { healthService, Disease, Disability } from '../../services/healthService';
import { useAuth } from '../../context/AuthContext';
import DiseaseModal from '../../components/dashboard/health/DiseaseModal';
import ConfirmDeleteModal from '../../components/dashboard/health/ConfirmDeleteModal';
import { Colors } from '../../constants/colors';

const ACTIVE_TAB_KEY = 'marai_fullPathologyCatalog_activeTab';
const DRAFT_KEY = 'marai_fullPathologyCatalog_diseaseDraft';
const PAGE_SIZE = 10;

export default function FullPathologyCatalogPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'Enfermedades' | 'Discapacidades'>(() => {
    const stored = sessionStorage.getItem(ACTIVE_TAB_KEY);
    return stored === 'Discapacidades' ? 'Discapacidades' : 'Enfermedades';
  });
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [disabilities, setDisabilities] = useState<Disability[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hoveredPageBtn, setHoveredPageBtn] = useState<'prev' | 'next' | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(() => !!sessionStorage.getItem(DRAFT_KEY));
  const [isLoading, setIsLoading] = useState(true);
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
    Promise.all([
      healthService.getDiseases(),
      healthService.getDisabilities()
    ]).then(([diseasesData, disabilitiesData]) => {
      setDiseases(diseasesData);
      setDisabilities(disabilitiesData);
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    sessionStorage.setItem(ACTIVE_TAB_KEY, activeTab);
  }, [activeTab]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  const handleModalSuccess = (record: any) => {
    const isEdit = !!editingRecord;
    if (activeTab === 'Enfermedades') {
      setDiseases(prev => isEdit ? prev.map(d => d.id === record.id ? record : d) : [record, ...prev]);
    } else {
      setDisabilities(prev => isEdit ? prev.map(d => d.id === record.id ? record : d) : [record, ...prev]);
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

  const filteredData = currentData.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const paginatedData = filteredData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <SuperAdminLayout>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <Link to="/admin/salud" style={{ textDecoration: 'none', color: Colors.primary, fontWeight: 500 }}>
          &larr; Volver a Salud
        </Link>
      </div>

      <DashboardHeader
        title="Catálogo Completo de Patologías"
        planLabel="Visualiza y gestiona todas las enfermedades y discapacidades del sistema"
        actions={<></>}
      />

      <div style={{ marginTop: '2rem', backgroundColor: Colors.white, borderRadius: '12px', padding: '1.5rem', border: `1px solid ${Colors.borderWarm}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: `1px solid ${Colors.borderWarm}`, paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={() => setActiveTab('Enfermedades')}
              style={{
                background: 'none',
                border: 'none',
                padding: '0.5rem 1rem',
                fontSize: '1rem',
                fontWeight: activeTab === 'Enfermedades' ? 600 : 400,
                color: activeTab === 'Enfermedades' ? Colors.primary : Colors.textSecondary,
                borderBottom: activeTab === 'Enfermedades' ? `2px solid ${Colors.primary}` : 'none',
                cursor: 'pointer'
              }}
            >
              Enfermedades
            </button>
            <button
              onClick={() => setActiveTab('Discapacidades')}
              style={{
                background: 'none',
                border: 'none',
                padding: '0.5rem 1rem',
                fontSize: '1rem',
                fontWeight: activeTab === 'Discapacidades' ? 600 : 400,
                color: activeTab === 'Discapacidades' ? Colors.primary : Colors.textSecondary,
                borderBottom: activeTab === 'Discapacidades' ? `2px solid ${Colors.primary}` : 'none',
                cursor: 'pointer'
              }}
            >
              Discapacidades
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <input
            type="text"
            placeholder={`Buscar ${activeTab.toLowerCase()}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              border: `1px solid ${Colors.borderWarm}`,
              width: '300px',
              outline: 'none'
            }}
          />
          <button
            onClick={() => { setEditingRecord(null); setIsModalOpen(true); }}
            style={{
              backgroundColor: Colors.primary,
              color: Colors.white,
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            + {activeTab === 'Enfermedades' ? 'Nueva Patología' : 'Nueva Discapacidad'}
          </button>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${Colors.borderWarm}`, textAlign: 'left' }}>
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500 }}>ID</th>
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500 }}>Nombre</th>
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500 }}>Descripción</th>
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500, width: '140px' }}>Peso de Severidad</th>
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500, width: '100px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: Colors.textSecondary }}>Cargando...</td>
              </tr>
            ) : paginatedData.length > 0 ? (
              paginatedData.map(item => (
                <tr key={item.id} style={{ borderBottom: `1px solid ${Colors.backgroundWarm}` }}>
                  <td style={{ padding: '1rem', color: Colors.textSecondary }}>#{item.id}</td>
                  <td style={{ padding: '1rem', fontWeight: 500, color: Colors.textPrimary }}>{item.name}</td>
                  <td style={{ padding: '1rem', color: Colors.textSecondary, maxWidth: '280px' }}>
                    <span
                      title={item.description || undefined}
                      style={{
                        display: 'block',
                        maxWidth: '280px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {item.description || '—'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: Colors.textSecondary }}>{item.severity_weight || 1}</td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button
                        title="Editar"
                        onClick={() => { setEditingRecord(item); setIsModalOpen(true); }}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: Colors.textSecondary, padding: '0.25rem', display: 'inline-flex' }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      </button>
                      <button
                        title="Eliminar"
                        onClick={() => setDeletingRecord(item)}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: Colors.textSecondary, padding: '0.25rem', display: 'inline-flex' }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: Colors.textSecondary }}>No se encontraron registros.</td>
              </tr>
            )}
          </tbody>
        </table>

        {!isLoading && filteredData.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
            <span style={{ color: Colors.textSecondary, fontSize: '0.875rem' }}>
              Página {currentPage} de {totalPages} ({filteredData.length} {filteredData.length === 1 ? 'resultado' : 'resultados'})
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                onMouseEnter={() => setHoveredPageBtn('prev')}
                onMouseLeave={() => setHoveredPageBtn(null)}
                disabled={currentPage === 1}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  border: `1px solid ${currentPage === 1 ? Colors.borderWarm : Colors.plusDark}`,
                  backgroundColor: currentPage === 1 ? Colors.white : (hoveredPageBtn === 'prev' ? Colors.plusPastel : Colors.white),
                  color: currentPage === 1 ? Colors.textDisabledWarm : Colors.plusDark,
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.15s ease'
                }}
              >
                Anterior
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                onMouseEnter={() => setHoveredPageBtn('next')}
                onMouseLeave={() => setHoveredPageBtn(null)}
                disabled={currentPage === totalPages}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  border: `1px solid ${currentPage === totalPages ? Colors.borderWarm : Colors.plusDark}`,
                  backgroundColor: currentPage === totalPages ? Colors.white : (hoveredPageBtn === 'next' ? Colors.plusPastel : Colors.white),
                  color: currentPage === totalPages ? Colors.textDisabledWarm : Colors.plusDark,
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.15s ease'
                }}
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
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
    </SuperAdminLayout>
  );
}

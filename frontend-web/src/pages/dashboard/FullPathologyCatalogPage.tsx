import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import { healthService, Disease, Disability } from '../../services/healthService';
import DiseaseModal from '../../components/dashboard/health/DiseaseModal';
import { Colors } from '../../constants/colors';

export default function FullPathologyCatalogPage() {
  const [activeTab, setActiveTab] = useState<'Enfermedades' | 'Discapacidades'>('Enfermedades');
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [disabilities, setDisabilities] = useState<Disability[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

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

  const handleSuccess = (newRecord: any) => {
    if (activeTab === 'Enfermedades') {
      setDiseases([newRecord, ...diseases]);
    } else {
      setDisabilities([newRecord, ...disabilities]);
    }
  };

  const currentData = activeTab === 'Enfermedades' ? diseases : disabilities;
  
  const filteredData = currentData.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            onClick={() => setIsModalOpen(true)}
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
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500 }}>Peso de Severidad</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', padding: '3rem', color: Colors.textSecondary }}>Cargando...</td>
              </tr>
            ) : filteredData.length > 0 ? (
              filteredData.map(item => (
                <tr key={item.id} style={{ borderBottom: `1px solid ${Colors.backgroundDefault}` }}>
                  <td style={{ padding: '1rem', color: Colors.textSecondary }}>#{item.id}</td>
                  <td style={{ padding: '1rem', fontWeight: 500, color: Colors.textPrimary }}>{item.name}</td>
                  <td style={{ padding: '1rem', color: Colors.textSecondary }}>{item.severity_weight || 1}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', padding: '3rem', color: Colors.textSecondary }}>No se encontraron registros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <DiseaseModal 
        isOpen={isModalOpen} 
        type={activeTab === 'Enfermedades' ? 'disease' : 'disability'}
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handleSuccess} 
      />
    </SuperAdminLayout>
  );
}

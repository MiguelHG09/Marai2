import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import { healthService, Medication } from '../../services/healthService';
import MedicationModal from '../../components/dashboard/health/MedicationModal';
import { Colors } from '../../constants/colors';

export default function FullMedicationCatalogPage() {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    healthService.getMedications().then(data => {
      setMeds(data);
      setIsLoading(false);
    });
  }, []);

  const handleSuccess = (newMed: Medication) => {
    setMeds([newMed, ...meds]);
  };

  const filteredMeds = meds.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <SuperAdminLayout>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <Link to="/admin/salud" style={{ textDecoration: 'none', color: Colors.primary, fontWeight: 500 }}>
          &larr; Volver a Salud
        </Link>
      </div>

      <DashboardHeader 
        title="Catálogo Completo de Medicamentos" 
        planLabel="Visualiza y gestiona todos los medicamentos registrados en el sistema" 
      />

      <div style={{ marginTop: '2rem', backgroundColor: Colors.white, borderRadius: '12px', padding: '1.5rem', border: `1px solid ${Colors.borderWarm}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <input 
            type="text" 
            placeholder="Buscar medicamento..." 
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
            + Nuevo Medicamento
          </button>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${Colors.borderWarm}`, textAlign: 'left' }}>
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500 }}>ID</th>
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500 }}>Nombre del Medicamento</th>
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500 }}>Patología Asociada</th>
              <th style={{ padding: '1rem', color: Colors.textSecondary, fontWeight: 500 }}>Peso de Impacto</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: Colors.textSecondary }}>Cargando...</td>
              </tr>
            ) : filteredMeds.length > 0 ? (
              filteredMeds.map(m => (
                <tr key={m.id} style={{ borderBottom: `1px solid ${Colors.backgroundDefault}` }}>
                  <td style={{ padding: '1rem', color: Colors.textSecondary }}>#{m.id}</td>
                  <td style={{ padding: '1rem', fontWeight: 500, color: Colors.textPrimary }}>{m.name}</td>
                  <td style={{ padding: '1rem', color: Colors.textSecondary }}>ID: {m.disease_id || 'General'}</td>
                  <td style={{ padding: '1rem', color: Colors.textSecondary }}>{m.impact_weight || 1}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: Colors.textSecondary }}>No se encontraron medicamentos.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <MedicationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handleSuccess} 
      />
    </SuperAdminLayout>
  );
}

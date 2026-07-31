import React from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import HealthStatCards from '../../components/dashboard/health/HealthStatCards';
import PathologyTable from '../../components/dashboard/health/PathologyTable';
import MedicationList from '../../components/dashboard/health/MedicationList';
import SeverityAlert from '../../components/dashboard/health/SeverityAlert';

export default function HealthCatalogPage() {
  return (
    <SuperAdminLayout>
      <DashboardHeader
        title="Gestión de Catálogos de Salud"
        planLabel="CRUD maestro de patologías y medicamentos del sistema"
        actions={<></>}
      />
      
      <div style={{ marginTop: '2rem' }}>
        <HealthStatCards />
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1.8fr 1fr', 
          gap: '1.5rem',
          alignItems: 'stretch'
        }}>
          <PathologyTable />
          <MedicationList />
        </div>

        <SeverityAlert />
      </div>
    </SuperAdminLayout>
  );
}

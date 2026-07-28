import React from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import B2BStatCards from '../../components/dashboard/b2b/B2BStatCards';
import B2BContractsTable from '../../components/dashboard/b2b/B2BContractsTable';
import FatigueIndexChart from '../../components/dashboard/b2b/FatigueIndexChart';
import PlatformUsageChart from '../../components/dashboard/b2b/PlatformUsageChart';

export default function B2BManagementPage() {
  return (
    <SuperAdminLayout>
      <DashboardHeader 
        title="Gestión de Empresas B2B" 
        planLabel="Control de contratos corporativos y licencias empresariales" 
      />
      
      <div style={{ marginTop: '2rem' }}>
        <B2BStatCards />
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1.8fr 1fr', 
          gap: '1.5rem',
          alignItems: 'stretch'
        }}>
          {/* Columna Izquierda: Tabla */}
          <B2BContractsTable />
          
          {/* Columna Derecha: Gráficas */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <FatigueIndexChart />
            <PlatformUsageChart />
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
}

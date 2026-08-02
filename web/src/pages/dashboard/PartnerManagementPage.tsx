import React, { useState } from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import PartnerStatCards from '../../components/dashboard/partners/PartnerStatCards';
import PartnerTabs from '../../components/dashboard/partners/PartnerTabs';
import PartnerMainTable from '../../components/dashboard/partners/PartnerMainTable';
import PendingRequestsList from '../../components/dashboard/partners/PendingRequestsList';
import TopPartnersList from '../../components/dashboard/partners/TopPartnersList';

export type FilterOption = 'Todos' | 'Activos' | 'Revocados';

export default function PartnerManagementPage() {
  const [filter, setFilter] = useState<FilterOption>('Todos');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUpdate = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <SuperAdminLayout>
      <DashboardHeader 
        title="Gestión de Partners" 
        planLabel="Moderación y control de comercios afiliados al ecosistema Marai" 
      />
      
      <div style={{ marginTop: '2rem' }}>
        <PartnerStatCards refreshTrigger={refreshTrigger} />
        
        <PartnerTabs currentFilter={filter} onFilterChange={setFilter} />
        
        <PartnerMainTable filter={filter} refreshTrigger={refreshTrigger} onUpdate={handleUpdate} />
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '2fr 1fr', 
          gap: '1.5rem',
          alignItems: 'start'
        }}>
          <PendingRequestsList onUpdate={handleUpdate} />
          <TopPartnersList />
        </div>
      </div>
    </SuperAdminLayout>
  );
}

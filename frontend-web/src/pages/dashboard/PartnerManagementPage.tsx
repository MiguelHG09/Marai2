import React from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import PartnerStatCards from '../../components/dashboard/partners/PartnerStatCards';
import PartnerTabs from '../../components/dashboard/partners/PartnerTabs';
import PartnerMainTable from '../../components/dashboard/partners/PartnerMainTable';
import PendingRequestsList from '../../components/dashboard/partners/PendingRequestsList';
import TopPartnersList from '../../components/dashboard/partners/TopPartnersList';

export default function PartnerManagementPage() {
  return (
    <SuperAdminLayout>
      <DashboardHeader 
        title="Gestión de Partners" 
        planLabel="Moderación y control de comercios afiliados al ecosistema Marai" 
      />
      
      <div style={{ marginTop: '2rem' }}>
        <PartnerStatCards />
        
        <PartnerTabs />
        
        <PartnerMainTable />
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1.5fr 1fr', 
          gap: '1.5rem',
          alignItems: 'start'
        }}>
          <PendingRequestsList />
          <TopPartnersList />
        </div>
      </div>
    </SuperAdminLayout>
  );
}

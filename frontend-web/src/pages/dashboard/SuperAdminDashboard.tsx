import React, { useState } from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import StatCards from '../../components/dashboard/StatCards';
import DashboardCharts from '../../components/dashboard/DashboardCharts';
import TopPartnersTable from '../../components/dashboard/TopPartnersTable';
import WelcomeModal from '../../components/dashboard/WelcomeModal';

export default function SuperAdminDashboard() {
  // Estado para controlar el modal de bienvenida usando sessionStorage
  const [showWelcome, setShowWelcome] = useState(() => {
    return !sessionStorage.getItem('welcomeShown');
  });

  const handleClose = () => {
    sessionStorage.setItem('welcomeShown', 'true');
    setShowWelcome(false);
  };

  return (
    <SuperAdminLayout>
      {showWelcome && (
        <WelcomeModal 
          onClose={handleClose} 
          adminName="Admin Principal"
          pendingPartnersCount={14}
        />
      )}
      
      <DashboardHeader title="Dashboard General" planLabel="Resumen operativo del sistema Marai" />
      
      <div style={{ marginTop: '2rem' }}>
        <StatCards />
        <DashboardCharts />
        <TopPartnersTable />
      </div>
    </SuperAdminLayout>
  );
}

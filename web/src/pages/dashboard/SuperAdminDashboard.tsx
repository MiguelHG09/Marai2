import React, { useState, useEffect } from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import StatCards from '../../components/dashboard/StatCards';
import DashboardCharts from '../../components/dashboard/DashboardCharts';
import TopPartnersTable from '../../components/dashboard/TopPartnersTable';
import WelcomeModal from '../../components/dashboard/WelcomeModal';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/adminService';

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  
  // Control de modal de bienvenida y carga de métricas
  const [showWelcome, setShowWelcome] = useState(() => {
    return !sessionStorage.getItem('welcomeShown');
  });
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    if (showWelcome) {
      adminService.getDashboardMetrics().then(metrics => {
        setPendingCount(metrics.pending_requests.new_partners);
      });
    }
  }, [showWelcome]);

  const handleClose = () => {
    sessionStorage.setItem('welcomeShown', 'true');
    setShowWelcome(false);
  };

  const adminName = user?.email ? user.email.split('@')[0] : 'Admin Principal';

  return (
    <SuperAdminLayout>
      {showWelcome && (
        <WelcomeModal 
          onClose={handleClose} 
          adminName={adminName}
          pendingPartnersCount={pendingCount}
        />
      )}
      
      {!showWelcome && (
        <>
          <DashboardHeader title="Dashboard General" planLabel="Resumen operativo del sistema Marai" />
          
          <div style={{ marginTop: '2rem' }}>
            <StatCards />
            <DashboardCharts />
            <TopPartnersTable />
          </div>
        </>
      )}
    </SuperAdminLayout>
  );
}

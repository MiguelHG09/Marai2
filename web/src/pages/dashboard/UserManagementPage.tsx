import React, { useState } from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import UserStatCards from '../../components/dashboard/users/UserStatCards';
import UserTable from '../../components/dashboard/users/UserTable';
import UserActivitySummary from '../../components/dashboard/users/UserActivitySummary';
import styles from './UserManagementPage.module.css';

export default function UserManagementPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  const handleUserUpdate = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <SuperAdminLayout>
      <DashboardHeader title="Gestión de Usuarios" planLabel="Administración de cuentas de usuarios finales del sistema" />
      
      <div style={{ marginTop: '2rem' }}>
        <UserStatCards refreshTrigger={refreshTrigger} />
        

        {/* Contenedor principal de la tabla y el panel lateral */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '2.5fr 1fr', 
          gap: '1.5rem',
          alignItems: 'start'
        }}>
          <UserTable onUpdate={handleUserUpdate} />
          <UserActivitySummary refreshTrigger={refreshTrigger} />
        </div>
      </div>
    </SuperAdminLayout>
  );
}

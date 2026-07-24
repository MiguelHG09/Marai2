import React from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import UserStatCards from '../../components/dashboard/users/UserStatCards';
import UserTable from '../../components/dashboard/users/UserTable';
import UserActivitySummary from '../../components/dashboard/users/UserActivitySummary';

export default function UserManagementPage() {
  return (
    <SuperAdminLayout>
      <DashboardHeader title="Gestión de Usuarios" planLabel="Administración de cuentas de usuarios finales del sistema" />
      
      <div style={{ marginTop: '2rem' }}>
        <UserStatCards />
        
        {/* Contenedor principal de la tabla y el panel lateral */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '2.5fr 1fr', 
          gap: '1.5rem',
          alignItems: 'start'
        }}>
          <UserTable />
          <UserActivitySummary />
        </div>
      </div>
    </SuperAdminLayout>
  );
}

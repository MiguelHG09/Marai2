import React, { useState } from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import UserStatCards from '../../components/dashboard/users/UserStatCards';
import UserTable from '../../components/dashboard/users/UserTable';
import UserActivitySummary from '../../components/dashboard/users/UserActivitySummary';
import styles from './UserManagementPage.module.css';

export default function UserManagementPage() {
  const [activeTab, setActiveTab] = useState('Todos');
  return (
    <SuperAdminLayout>
      <DashboardHeader title="Gestión de Usuarios" planLabel="Administración de cuentas de usuarios finales del sistema" />
      
      <div style={{ marginTop: '2rem' }}>
        <UserStatCards />
        
        <div className={styles.filters}>
          <div className={styles.tabs}>
            {['Todos', 'Premium', 'Regular', 'B2B', 'Suspendidos'].map(tab => (
              <button 
                key={tab}
                className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <button className={styles.advancedFilterBtn}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>
            Filtros avanzados
          </button>
        </div>

        {/* Contenedor principal de la tabla y el panel lateral */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '2.5fr 1fr', 
          gap: '1.5rem',
          alignItems: 'start'
        }}>
          <UserTable activeFilter={activeTab} />
          <UserActivitySummary />
        </div>
      </div>
    </SuperAdminLayout>
  );
}

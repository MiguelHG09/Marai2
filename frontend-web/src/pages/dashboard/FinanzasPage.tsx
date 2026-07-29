import React from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import { Colors } from '../../constants/colors';

export default function FinanzasPage() {
  return (
    <SuperAdminLayout>
      <DashboardHeader title="Finanzas" planLabel="Gestión financiera y facturación" />
      <div style={{ marginTop: '2rem', padding: '2rem', backgroundColor: Colors.white, borderRadius: '8px', border: `1px solid ${Colors.borderWarm}` }}>
        <p>Este módulo de Finanzas está en construcción. Aquí se mostrarán los reportes de ingresos, pagos a partners y facturación B2B.</p>
      </div>
    </SuperAdminLayout>
  );
}

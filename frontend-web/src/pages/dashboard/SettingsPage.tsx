import React from 'react';
import SuperAdminLayout from '../../components/layout/SuperAdminLayout';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import { Colors } from '../../constants/colors';

export default function SettingsPage() {
  return (
    <SuperAdminLayout>
      <DashboardHeader title="Configuración" planLabel="Ajustes del sistema" />
      <div style={{ marginTop: '2rem', padding: '2rem', backgroundColor: Colors.white, borderRadius: '8px', border: `1px solid ${Colors.borderWarm}` }}>
        <p>Este módulo de Configuración está en construcción. Aquí podrás gestionar variables de entorno, reglas de negocio y parámetros globales.</p>
      </div>
    </SuperAdminLayout>
  );
}

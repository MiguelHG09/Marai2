import { Routes, Route } from 'react-router-dom';
import LandingPage from '../pages/sections/LandingPage';
import BusinessRegister from "../pages/sections/BusinessRegister";
import LoginPage from '../pages/sections/LoginPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import CatalogPage from '../pages/dashboard/CatalogPage';
import BusinessInfoPage from '../pages/dashboard/BusinessInfoPage';
import ScanQrPage from '../pages/dashboard/ScanQrPage';
import SuperAdminDashboard from '../pages/dashboard/SuperAdminDashboard';
import UserManagementPage from '../pages/dashboard/UserManagementPage';
import HealthCatalogPage from '../pages/dashboard/HealthCatalogPage';
import FullMedicationCatalogPage from '../pages/dashboard/FullMedicationCatalogPage';
import FullPathologyCatalogPage from '../pages/dashboard/FullPathologyCatalogPage';
import PartnerManagementPage from '../pages/dashboard/PartnerManagementPage';
import B2BManagementPage from '../pages/dashboard/B2BManagementPage';
import TermsPage from '../pages/sections/TermsPage';
import PrivacyPage from '../pages/sections/PrivacyPage';
import ProtectedRoute from './ProtectedRoute';
import FinanzasPage from '../pages/dashboard/FinanzasPage';
import SettingsPage from '../pages/dashboard/SettingsPage';

// Router principal de la app web: define rutas públicas y rutas protegidas por rol.
export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/registro" element={<BusinessRegister />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/terminos" element={<TermsPage />} />
      <Route path="/privacidad" element={<PrivacyPage />} />

      {/* Portal de partner: métricas, catálogo, info de negocio y escaneo QR (roles 2 y 3) */}
      <Route element={<ProtectedRoute allowedRoles={[2, 3]} />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/catalogo" element={<CatalogPage />} />
        <Route path="/negocio" element={<BusinessInfoPage />} />
        <Route path="/escanear" element={<ScanQrPage />} />
      </Route>

      {/* super admin (rol 4) */}
      <Route element={<ProtectedRoute allowedRoles={[4]} />}>
        <Route path="/admin" element={<SuperAdminDashboard />} />
        <Route path="/admin/usuarios" element={<UserManagementPage />} />
        <Route path="/admin/salud" element={<HealthCatalogPage />} />
        <Route path="/admin/salud/patologias" element={<FullPathologyCatalogPage />} />
        <Route path="/admin/salud/medicamentos" element={<FullMedicationCatalogPage />} />
        <Route path="/admin/partners" element={<PartnerManagementPage />} />
        <Route path="/admin/b2b" element={<B2BManagementPage />} />
        <Route path="/admin/finanzas" element={<FinanzasPage />} />
        <Route path="/admin/configuracion" element={<SettingsPage />} />
      </Route>

    </Routes>


  );
}

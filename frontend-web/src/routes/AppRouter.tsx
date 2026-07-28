import { Routes, Route } from 'react-router-dom';
import LandingPage from '../pages/sections/LandingPage';
import BusinessRegister from "../pages/sections/BusinessRegister";
import LoginPage from '../pages/sections/LoginPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import CatalogPage from '../pages/dashboard/CatalogPage';
import CampaignsPage from '../pages/dashboard/CampaignsPage';
import PlanPage from '../pages/dashboard/PlanPage';
import SuperAdminDashboard from '../pages/dashboard/SuperAdminDashboard';
import UserManagementPage from '../pages/dashboard/UserManagementPage';
import HealthCatalogPage from '../pages/dashboard/HealthCatalogPage';
import PartnerManagementPage from '../pages/dashboard/PartnerManagementPage';
import B2BManagementPage from '../pages/dashboard/B2BManagementPage';

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/registro" element={<BusinessRegister />} />

      <Route path="/login" element={<LoginPage />} />

      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/catalogo" element={<CatalogPage />} />
      <Route path="/campanas" element={<CampaignsPage />} />
      <Route path="/mi-plan" element={<PlanPage />} />

      <Route path="/admin" element={<SuperAdminDashboard />} />
      <Route path="/admin/usuarios" element={<UserManagementPage />} />
      <Route path="/admin/salud" element={<HealthCatalogPage />} />
      <Route path="/admin/partners" element={<PartnerManagementPage />} />
      <Route path="/admin/b2b" element={<B2BManagementPage />} />

    </Routes>


  );
}

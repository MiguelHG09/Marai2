import { Routes, Route } from 'react-router-dom';
import LandingPage from '../pages/sections/LandingPage';
import BusinessRegister from "../pages/sections/BusinessRegister";
import LoginPage from '../pages/sections/LoginPage';

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/registro" element={<BusinessRegister />} />

      <Route path="/login" element={<LoginPage />} />

    </Routes>



  );
}

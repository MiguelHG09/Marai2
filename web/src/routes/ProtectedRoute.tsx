import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Colors } from '../constants/colors';

interface ProtectedRouteProps {
  allowedRoles: number[]; // 1: Usuario Final, 2: Partner, 3: B2B Admin, 4: Super Admin
}

// Guarda de rutas del portal web: exige sesión activa y rol permitido antes de renderizar la página.
// No repite la validación de approval_status (ya se hizo en el login); si un partner no aprobado nunca
// consiguió sesión, tampoco puede llegar hasta aquí.
export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background }}>
        <p style={{ color: Colors.textMutedWarm }}>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Cross-Platform Redirection (HU 1.2)
  // Si un "Usuario Final" intenta entrar a la web, lo bloqueamos.
  if (user.role_id === 1) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background, padding: '2rem', textAlign: 'center' }}>
        <h1 style={{ color: Colors.primaryDark, marginBottom: '1rem' }}>Descarga la App Móvil</h1>
        <p style={{ color: Colors.textSecondary, marginBottom: '2rem', maxWidth: '400px' }}>
          El acceso web está reservado para perfiles corporativos. 
          Para monitorear tu Índice de Vibrancia y acceder a tus recomendaciones, por favor utiliza la App Móvil de Marai.
        </p>
        <button 
          onClick={() => window.location.href = '/'} 
          style={{ backgroundColor: Colors.plus, color: Colors.white, padding: '0.8rem 1.5rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Volver al Inicio
        </button>
      </div>
    );
  }

  // Si tiene un rol válido corporativo pero intenta acceder a un área que no le corresponde
  if (!allowedRoles.includes(user.role_id)) {
    // Si es super admin y trata de entrar al dashboard normal, mandarlo a su portal
    if (user.role_id === 4) return <Navigate to="/admin" replace />;
    
    // Si es partner/b2b y trata de entrar al super admin, mandarlo a su dashboard
    if (user.role_id === 2 || user.role_id === 3) return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

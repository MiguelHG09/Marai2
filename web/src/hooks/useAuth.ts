import { useCallback, useState } from 'react';
import { supabase } from '../supabase';

type UseAuthResult = {
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
};

const SUSPENDED_MESSAGE = 'Tu cuenta aún no está aprobada o fue suspendida';

// traduce los mensajes de error de Supabase Auth a texto para el login
function translateAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos';
  }

  if (
    normalized.includes('rate limit') ||
    normalized.includes('too many requests') ||
    normalized.includes('for security purposes')
  ) {
    return 'Demasiados intentos, espera unos minutos';
  }

  return 'Ocurrió un error al iniciar sesión. Intenta de nuevo.';
}

// hook para login del portal web 
// negocios no aprobados esta función decide si la sesion se mantiene o cierra
export function useAuth(): UseAuthResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);

    // autenticacion normal contra Supabase Auth
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(translateAuthError(signInError.message));
      setLoading(false);
      return;
    }

    if (!data.user) {
      setLoading(false);
      return;
    }

    // la cuenta debe existir, estar activa y aprobada si es partner
    const { data: userRow, error: userError } = await supabase
      .schema('security')
      .from('users')
      .select('role_id, is_active')
      .eq('id', data.user.id)
      .single();

    if (userError || !userRow) {
      await supabase.auth.signOut();
      setError('No se pudo verificar tu cuenta. Intenta de nuevo.');
      setLoading(false);
      return;
    }

    if (!userRow.is_active) {
      await supabase.auth.signOut();
      setError(SUSPENDED_MESSAGE);
      setLoading(false);
      return;
    }

    const roleId = userRow.role_id;

    // si es cuenta de negocio (Partner, role_id 2), approval_status debe ser approved
    // si el negocio está pendiente/rechazado/suspendido, se cierra la ssesion y bloquea acceso
    if (roleId === 2) {
      const { data: profile, error: profileError } = await supabase
        .schema('partners')
        .from('partner_profiles')
        .select('approval_status')
        .eq('user_id', data.user.id)
        .single();

      if (profileError || !profile || profile.approval_status !== 'approved') {
        await supabase.auth.signOut();
        setError(SUSPENDED_MESSAGE);
        setLoading(false);
        return;
      }
    }

    // redirige segun rols
    if (roleId === 4) {
      window.location.href = '/admin';
    } else {
      window.location.href = '/dashboard';
    }

    setLoading(false);
  }, []);

  return { loading, error, login };
}

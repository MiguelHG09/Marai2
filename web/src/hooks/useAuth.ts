import { useCallback, useState } from 'react';
import { supabase } from '../supabase';

type UseAuthResult = {
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
};

const SUSPENDED_MESSAGE = 'Tu cuenta aún no está aprobada o fue suspendida';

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

export function useAuth(): UseAuthResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);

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

    // Guardia de Login: la cuenta debe existir, estar activa y (si es Partner) aprobada.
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

    if (roleId === 4) {
      window.location.href = '/admin';
    } else {
      window.location.href = '/dashboard';
    }

    setLoading(false);
  }, []);

  return { loading, error, login };
}

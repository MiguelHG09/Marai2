import { useCallback, useState } from 'react';
import { supabase } from '../supabase';
import type { UserRole } from '../types/auth';

type UseAuthResult = {
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
};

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

// Las rutas de dashboard no existen aún, solo se deja el TODO.
function resolveRedirect(role: UserRole | undefined) {
  switch (role) {
    case 'Partner':
      // TODO: Partner → /dashboard/partner
      break;
    case 'EmpresaB2B':
      // TODO: EmpresaB2B → /dashboard/empresa
      break;
    case 'SuperAdmin':
      // TODO: SuperAdmin → /dashboard/admin
      break;
    case 'UsuarioFinal':
    default:
      // TODO: UsuarioFinal → mostrar modal o redirigir a página de descarga
      break;
  }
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

    const role = data.user?.user_metadata?.role as UserRole | undefined;
    resolveRedirect(role);

    setLoading(false);
  }, []);

  return { loading, error, login };
}

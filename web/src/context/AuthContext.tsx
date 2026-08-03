import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../supabase';

interface UserContextType {
  id: string;
  email: string | undefined;
  role_id: number;
}

interface AuthContextProps {
  user: UserContextType | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

// Contexto global de sesión del portal web: expone el usuario autenticado (id, email, role_id) a toda la app.
// No valida approval_status (eso ya lo hizo useAuth.login antes de crear la sesión); solo refleja el rol para
// que ProtectedRoute decida a qué páginas puede entrar.
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserContextType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Busca el role_id del usuario autenticado en security.users para completar el contexto.
  const fetchUserData = async (authUser: any) => {
    try {
      const { data, error } = await supabase
        .schema('security')
        .from('users')
        .select('role_id')
        .eq('id', authUser.id)
        .single();

      if (error) {
        console.error('Error fetching role:', error);
        setUser({ id: authUser.id, email: authUser.email, role_id: 1 }); // Default fallback
      } else {
        setUser({
          id: authUser.id,
          email: authUser.email,
          role_id: data?.role_id || 1
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchUserData(session.user);
      } else {
        setIsLoading(false);
      }
    });

    // Listen to Auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setIsLoading(true);
        fetchUserData(session.user);
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Cierra la sesión de Supabase y limpia el estado local.
  const signOut = async () => {
    await supabase.auth.signOut();
    sessionStorage.removeItem('welcomeShown');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

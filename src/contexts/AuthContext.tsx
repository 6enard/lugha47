import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

interface User {
  uid: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signup: (email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  authGateOpen: boolean;
  openAuthGate: (redirectLabel?: string) => void;
  closeAuthGate: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

function toUser(session: Session | null): User | null {
  if (!session?.user) return null;
  return {
    uid: session.user.id,
    email: session.user.email || '',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  useEffect(() => {
    // If the auth service is unreachable (offline, blocked network), don't hold
    // the whole app hostage behind the spinner — show it signed out instead.
    const fallback = setTimeout(() => setLoading(false), 4000);

    supabase.auth
      .getSession()
      .then(({ data }) => {
        clearTimeout(fallback);
        setUser(toUser(data.session));
        setLoading(false);
      })
      .catch(() => {
        clearTimeout(fallback);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(toUser(session));
      setLoading(false);
    });

    return () => {
      clearTimeout(fallback);
      subscription.unsubscribe();
    };
  }, []);

  const signup = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  };

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  };

  const openAuthGate = () => setAuthGateOpen(true);
  const closeAuthGate = () => setAuthGateOpen(false);

  const value = {
    user,
    loading,
    signup,
    login,
    logout,
    authGateOpen,
    openAuthGate,
    closeAuthGate,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

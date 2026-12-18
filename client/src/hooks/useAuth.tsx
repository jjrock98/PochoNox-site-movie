import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

type Ctx = {
  user: User | null;
  loading: boolean;
  isGuest: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  upgradeGuest: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthCtx = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthCtx);

const check = ({ error }: { error: Error | null }) => { if (error) throw error; };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const value: Ctx = {
    user,
    loading,
    isGuest: !!user?.is_anonymous,
    signIn: async (email, password) => check(await supabase.auth.signInWithPassword({ email, password })),
    signUp: async (email, password) => check(await supabase.auth.signUp({ email, password })),
    continueAsGuest: async () => check(await supabase.auth.signInAnonymously()),
    // Mantiene el mismo user.id → conserva Mi lista e historial
    upgradeGuest: async (email, password) => check(await supabase.auth.updateUser({ email, password })),
    signOut: async () => check(await supabase.auth.signOut()),
  };

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

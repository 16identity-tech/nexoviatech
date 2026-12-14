'use client';

/* Admin sign-in. Supabase email+password when configured; in demo mode
   a local gate that keeps nothing secret — it exists so the admin can be
   clicked through, not to protect anything. */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { hasSupabase, supabase } from './supabase';

type Api = {
  email: string | null;
  ready: boolean;
  demo: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};
const Ctx = createContext<Api | null>(null);
const DEMO_KEY = 'nx-admin-demo';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasSupabase) {
      try { setEmail(localStorage.getItem(DEMO_KEY)); } catch {}
      setReady(true);
      return;
    }
    supabase().auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null); setReady(true);
    });
    const { data: sub } = supabase().auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (e: string, password: string) => {
    if (!hasSupabase) {
      if (!e.trim()) throw new Error('Enter an email to continue');
      try { localStorage.setItem(DEMO_KEY, e); } catch {}
      setEmail(e);
      return;
    }
    const { error } = await supabase().auth.signInWithPassword({ email: e, password });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    if (!hasSupabase) { try { localStorage.removeItem(DEMO_KEY); } catch {} setEmail(null); return; }
    await supabase().auth.signOut();
  }, []);

  return <Ctx.Provider value={{ email, ready, demo: !hasSupabase, signIn, signOut }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const api = useContext(Ctx);
  if (!api) throw new Error('useAuth must be used inside <AuthProvider>');
  return api;
}

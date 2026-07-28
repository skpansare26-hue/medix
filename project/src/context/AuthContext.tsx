import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profile, Caregiver, Relationship } from '@/types/database';

interface SignUpData {
  email: string;
  password: string;
  fullName: string;
  age: number;
  phone: string;
  caregiverName: string;
  caregiverPhone: string;
  relationship: Relationship;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  caregiver: Caregiver | null;
  loading: boolean;
  signUp: (data: SignUpData) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [caregiver, setCaregiver] = useState<Caregiver | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(uid: string) {
    const [pRes, cRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('caregivers').select('*').eq('user_id', uid).maybeSingle(),
    ]);
    setProfile((pRes.data as Profile | null) ?? null);
    setCaregiver((cRes.data as Caregiver | null) ?? null);
  }

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      const uid = data.session?.user?.id;
      if (uid) loadProfile(uid).finally(() => mounted && setLoading(false));
      else setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      (async () => {
        setSession(newSession);
        const uid = newSession?.user?.id;
        if (uid) await loadProfile(uid);
        else { setProfile(null); setCaregiver(null); }
        setLoading(false);
      })();
    });
    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, []);

  const signUp: AuthContextValue['signUp'] = async (data) => {
    const { data: res, error } = await supabase.auth.signUp({ email: data.email, password: data.password });
    if (error) return { error: error.message };
    const uid = res.user?.id;
    if (!uid) return { error: 'Sign-up failed. Please try again.' };

    const [pRes, cRes] = await Promise.all([
      supabase.from('profiles').insert({ id: uid, full_name: data.fullName, age: data.age, phone: data.phone }),
      supabase.from('caregivers').insert({ user_id: uid, name: data.caregiverName, phone: data.caregiverPhone, relationship: data.relationship }),
    ]);
    if (pRes.error || cRes.error) {
      return { error: pRes.error?.message || cRes.error?.message || 'Failed to save profile details.' };
    }
    await loadProfile(uid);
    return { error: null };
  };

  const signIn: AuthContextValue['signIn'] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null); setCaregiver(null); setSession(null);
  };

  const resetPassword: AuthContextValue['resetPassword'] = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset`,
    });
    return { error: error?.message ?? null };
  };

  const refreshProfile = async () => {
    const uid = session?.user?.id;
    if (uid) await loadProfile(uid);
  };

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, profile, caregiver, loading, signUp, signIn, signOut, resetPassword, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

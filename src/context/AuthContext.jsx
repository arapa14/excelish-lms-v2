import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { AuthContext } from '../hooks/useAuth';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileState, setProfileState] = useState({ userId: null, data: null });

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      if (!mounted) return;
      setSession(currentSession);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setProfileState({ userId: null, data: null });
      }
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user?.id ?? null;

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .eq('id', userId)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          console.error('Gagal mengambil profil:', error.message);
          setProfileState({ userId, data: null });
        } else {
          setProfileState({ userId, data });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const signIn = async (email, password) => {
    return supabase.auth.signInWithPassword({ email, password });
  };

  const signUp = async ({ fullName, email, password }) => {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      setSession(null);
      setProfileState({ userId: null, data: null });
    }
    return { error };
  };

  const profile = userId && profileState.userId === userId ? profileState.data : null;
  const profileLoading = Boolean(userId && profileState.userId !== userId);

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    role: profile?.role ?? null,
    isAdmin: profile?.role === 'admin',
    loading: authLoading || profileLoading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
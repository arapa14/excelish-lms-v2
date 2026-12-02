import { createContext, useContext } from 'react';

/**
 * @typedef {Object} AuthContextValue
 * @property {import('@supabase/supabase-js').Session | null} session
 * @property {import('@supabase/supabase-js').User | null} user
 * @property {{ id: string, full_name: string, email: string, role: 'admin' | 'user' } | null} profile
 * @property {'admin' | 'user' | null} role
 * @property {boolean} isAdmin
 * @property {boolean} loading
 * @property {(email: string, password: string) => Promise<any>} signIn
 * @property {(payload: { fullName: string, email: string, password: string }) => Promise<any>} signUp
 * @property {() => Promise<{ error: any }>} signOut
 */

/** @type {import('react').Context<AuthContextValue | null>} */
export const AuthContext = createContext(null);

/** @returns {AuthContextValue} */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}
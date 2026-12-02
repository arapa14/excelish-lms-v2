import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

async function invokeAdminUsers(payload) {
  const { data, error } = await supabase.functions.invoke('admin-users', {
    body: payload,
  });

  if (error) {
    let message = error.message || 'Gagal menghubungi server.';
    try {
      const errBody = await error.context?.json();
      if (errBody?.error) message = errBody.error;
    } catch {
      // Gunakan pesan bawaan jika body bukan JSON
    }
    return { data: null, error: new Error(message) };
  }

  if (data?.error) {
    return { data: null, error: new Error(data.error) };
  }

  return { data, error: null };
}

export function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    supabase
      .from('profiles')
      .select('id, full_name, email, role, created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (cancelled) return;
        if (fetchError) {
          setError(fetchError.message);
        } else {
          setUsers(data ?? []);
          setError('');
        }
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const createUser = async ({ full_name, email, password, role }) => {
    const { data, error: invokeError } = await invokeAdminUsers({
      action: 'create',
      full_name,
      email,
      password,
      role,
    });

    if (invokeError) return { error: invokeError };
    setUsers((prev) => [data.user, ...prev]);
    return { data: data.user, error: null };
  };

  const updateUser = async (id, { full_name, email, password, role }) => {
    const { data, error: invokeError } = await invokeAdminUsers({
      action: 'update',
      id,
      full_name,
      email,
      password,
      role,
    });

    if (invokeError) return { error: invokeError };
    setUsers((prev) => prev.map((u) => (u.id === id ? data.user : u)));
    return { data: data.user, error: null };
  };

  const deleteUser = async (id) => {
    const { error: invokeError } = await invokeAdminUsers({
      action: 'delete',
      id,
    });

    if (invokeError) return { error: invokeError };
    setUsers((prev) => prev.filter((u) => u.id !== id));
    return { error: null };
  };

  return { users, loading, error, createUser, updateUser, deleteUser };
}
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useTasks(userId) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    supabase
      .from('tasks')
      .select('id, title, description, status, due_date, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (cancelled) return;
        if (fetchError) {
          setError(fetchError.message);
        } else {
          setTasks(data ?? []);
          setError('');
        }
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const addTask = async ({ title, description, status = 'todo', due_date = null }) => {
    const { data, error: insertError } = await supabase
      .from('tasks')
      .insert({
        user_id: userId,
        title: title.trim(),
        description: description?.trim() || null,
        status,
        due_date: due_date || null,
      })
      .select('id, title, description, status, due_date, created_at')
      .single();

    if (insertError) return { error: insertError };
    setTasks((prev) => [data, ...prev]);
    return { data, error: null };
  };

  const updateTask = async (id, updates) => {
    const payload = {
      ...updates,
      ...(updates.title !== undefined ? { title: updates.title.trim() } : {}),
      ...(updates.description !== undefined
        ? { description: updates.description?.trim() || null }
        : {}),
      ...(updates.due_date !== undefined ? { due_date: updates.due_date || null } : {}),
    };

    const { data, error: updateError } = await supabase
      .from('tasks')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select('id, title, description, status, due_date, created_at')
      .single();

    if (updateError) return { error: updateError };
    setTasks((prev) => prev.map((t) => (t.id === id ? data : t)));
    return { data, error: null };
  };

  const deleteTask = async (id) => {
    const { error: deleteError } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (deleteError) return { error: deleteError };
    setTasks((prev) => prev.filter((t) => t.id !== id));
    return { error: null };
  };

  return { tasks, loading, error, addTask, updateTask, deleteTask };
}
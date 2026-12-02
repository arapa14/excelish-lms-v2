import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useQuizzes(userId) {
  const [quizzes, setQuizzes] = useState([]);
  const [modules, setModules] = useState([]);
  const [attemptsMap, setAttemptsMap] = useState({});
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    async function loadData() {
      const [quizzesRes, modulesRes, attemptsRes] = await Promise.all([
        supabase
          .from('quizzes')
          .select('id, module_id, title, description, created_at, modules(id, title), questions(count)')
          .order('created_at', { ascending: false }),
        supabase.from('modules').select('id, title').order('title', { ascending: true }),
        supabase
          .from('quiz_attempts')
          .select('quiz_id, score, completed_at')
          .eq('user_id', userId)
          .order('completed_at', { ascending: false }),
      ]);

      if (cancelled) return;

      if (quizzesRes.error) {
        setError(quizzesRes.error.message);
      } else {
        setQuizzes(quizzesRes.data ?? []);
        setError('');
      }

      setModules(modulesRes.data ?? []);

      // Ringkas jumlah percobaan & skor tertinggi per quiz_id
      const map = {};
      for (const att of attemptsRes.data ?? []) {
        const score = Number(att.score);
        if (!map[att.quiz_id]) {
          map[att.quiz_id] = { bestScore: score, lastScore: score, count: 1 };
        } else {
          map[att.quiz_id].count += 1;
          if (score > map[att.quiz_id].bestScore) {
            map[att.quiz_id].bestScore = score;
          }
        }
      }
      setAttemptsMap(map);
      setLoading(false);
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const addQuiz = async ({ title, description, module_id }) => {
    const { data, error: insertError } = await supabase
      .from('quizzes')
      .insert({
        title: title.trim(),
        description: description?.trim() || null,
        module_id: module_id || null,
      })
      .select('id, module_id, title, description, created_at, modules(id, title), questions(count)')
      .single();

    if (insertError) return { error: insertError };
    setQuizzes((prev) => [data, ...prev]);
    return { data, error: null };
  };

  const updateQuiz = async (id, { title, description, module_id }) => {
    const { data, error: updateError } = await supabase
      .from('quizzes')
      .update({
        title: title.trim(),
        description: description?.trim() || null,
        module_id: module_id || null,
      })
      .eq('id', id)
      .select('id, module_id, title, description, created_at, modules(id, title), questions(count)')
      .single();

    if (updateError) return { error: updateError };
    setQuizzes((prev) => prev.map((q) => (q.id === id ? data : q)));
    return { data, error: null };
  };

  const deleteQuiz = async (id) => {
    const { error: deleteError } = await supabase.from('quizzes').delete().eq('id', id);
    if (deleteError) return { error: deleteError };
    setQuizzes((prev) => prev.filter((q) => q.id !== id));
    return { error: null };
  };

  return { quizzes, modules, attemptsMap, loading, error, addQuiz, updateQuiz, deleteQuiz };
}
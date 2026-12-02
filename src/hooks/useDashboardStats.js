import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useDashboardStats(userId, isAdmin) {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalModules: 0,
    totalQuizzes: 0,
    totalAttempts: 0,
    avgScore: 0,
    scoreChart: [],
  });
  const [loading, setLoading] = useState(Boolean(userId));

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    async function loadStats() {
      const modulesReq = supabase.from('modules').select('id', { count: 'exact', head: true });
      const quizzesReq = supabase.from('quizzes').select('id', { count: 'exact', head: true });

      if (isAdmin) {
        const [usersRes, modulesRes, quizzesRes, attemptsRes] = await Promise.all([
          supabase.from('profiles').select('id', { count: 'exact', head: true }),
          modulesReq,
          quizzesReq,
          supabase
            .from('quiz_attempts')
            .select('score, completed_at, quizzes(title)')
            .order('completed_at', { ascending: false })
            .limit(50),
        ]);

        if (cancelled) return;

        const attempts = attemptsRes.data ?? [];
        const avgScore = attempts.length
          ? Math.round(attempts.reduce((sum, a) => sum + Number(a.score), 0) / attempts.length)
          : 0;

        // Agregasi rata-rata skor per judul kuis
        const grouped = attempts.reduce((acc, item) => {
          const title = item.quizzes?.title || 'Kuis';
          if (!acc[title]) acc[title] = { sum: 0, count: 0 };
          acc[title].sum += Number(item.score);
          acc[title].count += 1;
          return acc;
        }, {});

        const scoreChart = Object.entries(grouped).map(([name, val]) => ({
          name: name.length > 18 ? `${name.slice(0, 18)}…` : name,
          skor: Math.round(val.sum / val.count),
        }));

        setStats({
          totalUsers: usersRes.count ?? 0,
          totalModules: modulesRes.count ?? 0,
          totalQuizzes: quizzesRes.count ?? 0,
          totalAttempts: attempts.length,
          avgScore,
          scoreChart,
        });
      } else {
        const [modulesRes, quizzesRes, attemptsRes] = await Promise.all([
          modulesReq,
          quizzesReq,
          supabase
            .from('quiz_attempts')
            .select('id, score, completed_at, quizzes(title)')
            .eq('user_id', userId)
            .order('completed_at', { ascending: true })
            .limit(10),
        ]);

        if (cancelled) return;

        const attempts = attemptsRes.data ?? [];
        const avgScore = attempts.length
          ? Math.round(attempts.reduce((sum, a) => sum + Number(a.score), 0) / attempts.length)
          : 0;

        const scoreChart = attempts.map((a, idx) => ({
          name: a.quizzes?.title
            ? a.quizzes.title.slice(0, 14) + (a.quizzes.title.length > 14 ? '…' : '')
            : `Kuis #${idx + 1}`,
          skor: Number(a.score),
        }));

        setStats({
          totalUsers: 0,
          totalModules: modulesRes.count ?? 0,
          totalQuizzes: quizzesRes.count ?? 0,
          totalAttempts: attempts.length,
          avgScore,
          scoreChart,
        });
      }

      setLoading(false);
    }

    loadStats();

    return () => {
      cancelled = true;
    };
  }, [userId, isAdmin]);

  return { stats, loading };
}
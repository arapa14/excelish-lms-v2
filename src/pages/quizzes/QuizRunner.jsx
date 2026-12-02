import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { PageTransition } from '../../components/ui/MotionPrimitives';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function QuizRunner() {
  const { quizId } = useParams();
  const { user } = useAuth();

  const [quizState, setQuizState] = useState({
    loadedId: null,
    quiz: null,
    questions: [],
    error: '',
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!quizId) return;
    let cancelled = false;

    async function loadQuiz() {
      const [quizRes, questionsRes] = await Promise.all([
        supabase.from('quizzes').select('id, title, description').eq('id', quizId).single(),
        supabase
          .from('questions')
          .select('id, question_text, options, correct_option_index, explanation, order_index')
          .eq('quiz_id', quizId)
          .order('order_index', { ascending: true })
          .order('created_at', { ascending: true }),
      ]);

      if (cancelled) return;

      if (quizRes.error || questionsRes.error) {
        setQuizState({
          loadedId: quizId,
          quiz: null,
          questions: [],
          error: quizRes.error?.message || questionsRes.error?.message || 'Gagal memuat kuis.',
        });
        return;
      }

      setQuizState({
        loadedId: quizId,
        quiz: quizRes.data,
        questions: questionsRes.data ?? [],
        error: '',
      });
    }

    loadQuiz();

    return () => {
      cancelled = true;
    };
  }, [quizId]);

  const loading = quizState.loadedId !== quizId;
  const { quiz, questions, error } = quizState;

  const handleSelectOption = (questionId, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmitQuiz = async () => {
    const unansweredCount = questions.filter((q) => answers[q.id] === undefined).length;
    if (
      unansweredCount > 0 &&
      !window.confirm(`Masih ada ${unansweredCount} soal belum dijawab. Tetap kumpulkan?`)
    ) {
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    let totalCorrect = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correct_option_index) {
        totalCorrect += 1;
      }
    }

    const totalQuestions = questions.length;
    const score = Number(((totalCorrect / totalQuestions) * 100).toFixed(2));

    const { error: insertError } = await supabase.from('quiz_attempts').insert({
      user_id: user.id,
      quiz_id: quizId,
      score,
      total_correct: totalCorrect,
      total_questions: totalQuestions,
    });

    setSubmitting(false);

    if (insertError) {
      setSubmitError(`Gagal menyimpan skor: ${insertError.message}`);
      return;
    }

    setResult({ score, totalCorrect, totalQuestions });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setSubmitError('');
  };

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-sky-400" />
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <PageTransition className="max-w-xl mx-auto glass-card p-8 text-center space-y-4">
        <p className="text-sm text-rose-300">{error || 'Paket soal tidak ditemukan.'}</p>
        <Link to="/quizzes" className="btn-secondary">
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Latihan Soal
        </Link>
      </PageTransition>
    );
  }

  if (questions.length === 0) {
    return (
      <PageTransition className="max-w-xl mx-auto glass-card p-8 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-100">{quiz.title}</h2>
        <p className="text-sm text-slate-400">
          Paket latihan ini belum memiliki butir pertanyaan.
        </p>
        <Link to="/quizzes" className="btn-secondary">
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </Link>
      </PageTransition>
    );
  }

  // Layar Hasil & Pembahasan
  if (result) {
    const passed = result.score >= 70;
    return (
      <PageTransition className="max-w-3xl mx-auto space-y-6">
        <div className="glass-card p-7 sm:p-9 text-center relative overflow-hidden">
          <div
            className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-56 rounded-full blur-3xl ${
              passed ? 'bg-emerald-500/20' : 'bg-amber-500/20'
            }`}
          />

          <div className="relative z-10">
            <div
              className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 border ${
                passed
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-400/30 shadow-[0_0_30px_-6px_rgba(16,185,129,0.5)]'
                  : 'bg-amber-500/15 text-amber-400 border-amber-400/30 shadow-[0_0_30px_-6px_rgba(245,158,11,0.5)]'
              }`}
            >
              <Award className="w-8 h-8" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/[0.05] border border-white/[0.09] text-slate-300 mb-2">
              <Sparkles className="w-3 h-3 text-sky-400" />
              {passed ? 'Hasil Sangat Baik!' : 'Terus Berlatih!'}
            </span>

            <h1 className="text-xl font-bold text-slate-100">{quiz.title}</h1>
            <p className="text-5xl font-extrabold text-gradient tabular-nums mt-4">
              {Math.round(result.score)}%
            </p>
            <p className="text-sm text-slate-400 mt-2">
              Benar <span className="text-slate-100 font-semibold">{result.totalCorrect}</span> dari{' '}
              <span className="text-slate-100 font-semibold">{result.totalQuestions}</span> soal
            </p>

            <div className="flex flex-wrap justify-center gap-3 mt-7">
              <button type="button" onClick={handleRetry} className="btn-primary">
                <RotateCcw className="w-4 h-4" />
                Ulangi Latihan
              </button>
              <Link to="/quizzes" className="btn-secondary">
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Daftar
              </Link>
            </div>
          </div>
        </div>

        {/* Pembahasan tiap soal */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-100 tracking-tight">
            Pembahasan Jawaban
          </h2>

          {questions.map((q, idx) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correct_option_index;
            const opts = Array.isArray(q.options) ? q.options : [];

            return (
              <div key={q.id} className="glass-card p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-100 leading-relaxed">
                    <span className="text-sky-400 mr-1.5">{idx + 1}.</span>
                    {q.question_text}
                  </p>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-1 rounded-full shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Benar
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-300 bg-rose-500/15 border border-rose-500/25 px-2.5 py-1 rounded-full shrink-0">
                      <XCircle className="w-3.5 h-3.5" />
                      Salah
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {opts.map((opt, optIdx) => {
                    const isRightOpt = optIdx === q.correct_option_index;
                    const isPickedWrong = optIdx === userAnswer && !isRightOpt;

                    let style = 'border-white/[0.07] bg-white/[0.02] text-slate-300';
                    if (isRightOpt) {
                      style =
                        'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 font-medium';
                    } else if (isPickedWrong) {
                      style = 'border-rose-500/40 bg-rose-500/15 text-rose-200';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`px-3.5 py-2.5 rounded-xl border text-sm flex items-center gap-2.5 ${style}`}
                      >
                        <span className="font-bold text-xs">{OPTION_LETTERS[optIdx]}.</span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div className="p-3.5 rounded-xl bg-sky-500/[0.07] border border-sky-400/20 text-xs text-slate-300 leading-relaxed">
                    <span className="font-semibold text-sky-300">Pembahasan: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </PageTransition>
    );
  }

  // Layar Pengerjaan Kuis
  const currentQuestion = questions[currentIndex];
  const currentOptions = Array.isArray(currentQuestion.options) ? currentQuestion.options : [];
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);

  return (
    <PageTransition className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-sky-300 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Keluar dari Latihan
        </Link>
        <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-300 tabular-nums">
          Terjawab {answeredCount} / {questions.length}
        </span>
      </div>

      {/* Header & Progress */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-lg font-bold text-slate-50">{quiz.title}</h1>
          <span className="text-xs font-semibold text-sky-400 tabular-nums">
            {progressPercent}%
          </span>
        </div>

        <div className="mt-3 w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/[0.06]">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 shadow-[0_0_12px_rgba(56,189,248,0.6)]"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        {/* Navigasi Nomor Soal */}
        <div className="flex flex-wrap gap-2 mt-4">
          {questions.map((q, idx) => {
            const isActive = idx === currentIndex;
            const isAnswered = answers[q.id] !== undefined;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-9 h-9 rounded-xl text-xs font-semibold border cursor-pointer transition-all tabular-nums ${
                  isActive
                    ? 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white border-sky-300/50 shadow-[0_0_16px_-3px_rgba(56,189,248,0.6)]'
                    : isAnswered
                    ? 'bg-sky-500/15 text-sky-300 border-sky-400/30 hover:bg-sky-500/25'
                    : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:bg-white/[0.07] hover:text-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {submitError && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm text-rose-300">
          {submitError}
        </div>
      )}

      {/* Kartu Pertanyaan Aktif */}
      <div className="glass-card p-6 sm:p-7 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
          >
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-sky-400">
                Soal {currentIndex + 1} dari {questions.length}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-50 mt-1.5 leading-relaxed">
                {currentQuestion.question_text}
              </h2>
            </div>

            <div className="space-y-2.5">
              {currentOptions.map((opt, optIdx) => {
                const isSelected = answers[currentQuestion.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm flex items-center gap-3.5 cursor-pointer transition-all active:scale-[0.995] ${
                      isSelected
                        ? 'border-sky-400/60 bg-sky-500/15 text-white font-medium shadow-[0_0_24px_-8px_rgba(56,189,248,0.5)]'
                        : 'border-white/[0.08] bg-white/[0.02] hover:border-white/[0.18] hover:bg-white/[0.05] text-slate-300'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white'
                          : 'bg-white/[0.06] text-slate-400'
                      }`}
                    >
                      {OPTION_LETTERS[optIdx]}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigasi Sebelumnya / Berikutnya / Kumpulkan */}
        <div className="pt-5 mt-6 border-t border-white/[0.07] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="btn-secondary disabled:opacity-35"
          >
            <ArrowLeft className="w-4 h-4" />
            Sebelumnya
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="btn-primary"
            >
              Berikutnya
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitQuiz}
              className="btn-primary"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Mengumpulkan...' : 'Selesai & Lihat Skor'}
            </button>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
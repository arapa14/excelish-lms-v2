import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  Loader2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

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
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setSubmitError('');
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl p-6 text-center space-y-3">
        <p className="text-sm text-red-600">{error || 'Paket soal tidak ditemukan.'}</p>
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Latihan Soal
        </Link>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">{quiz.title}</h2>
        <p className="text-sm text-slate-500">Paket latihan ini belum memiliki butir pertanyaan.</p>
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </Link>
      </div>
    );
  }

  // Tampilan Hasil & Pembahasan
  if (result) {
    const passed = result.score >= 70;
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center">
          <div
            className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3 ${
              passed ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
            }`}
          >
            <Award className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">{quiz.title}</h1>
          <p className="text-4xl font-extrabold text-slate-900 mt-3">
            {Math.round(result.score)}%
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Benar {result.totalCorrect} dari {result.totalQuestions} soal
          </p>

          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Ulangi Latihan
            </button>
            <Link
              to="/quizzes"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Daftar
            </Link>
          </div>
        </div>

        {/* Pembahasan tiap soal */}
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Pembahasan Jawaban</h2>
          {questions.map((q, idx) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correct_option_index;
            const opts = Array.isArray(q.options) ? q.options : [];

            return (
              <div
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900">
                    {idx + 1}. {q.question_text}
                  </p>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Benar
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 px-2.5 py-1 rounded-full shrink-0">
                      <XCircle className="w-3.5 h-3.5" />
                      Salah
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {opts.map((opt, optIdx) => {
                    const isRightOpt = optIdx === q.correct_option_index;
                    const isPickedWrong = optIdx === userAnswer && !isRightOpt;

                    let style = 'border-slate-200 bg-white text-slate-700';
                    if (isRightOpt) {
                      style = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
                    } else if (isPickedWrong) {
                      style = 'border-red-300 bg-red-50 text-red-800';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`px-3.5 py-2 rounded-lg border text-sm flex items-center gap-2 ${style}`}
                      >
                        <span className="font-semibold">{OPTION_LETTERS[optIdx]}.</span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Pembahasan: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Tampilan Pengerjaan Kuis
  const currentQuestion = questions[currentIndex];
  const currentOptions = Array.isArray(currentQuestion.options) ? currentQuestion.options : [];
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Keluar
        </Link>
        <span className="text-xs font-medium text-slate-500">
          Terjawab {answeredCount} / {questions.length}
        </span>
      </div>

      {/* Header & Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h1 className="text-lg font-bold text-slate-900">{quiz.title}</h1>
        <div className="mt-3 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Navigasi Nomor Soal */}
        <div className="flex flex-wrap gap-1.5 mt-4">
          {questions.map((q, idx) => {
            const isActive = idx === currentIndex;
            const isAnswered = answers[q.id] !== undefined;
            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : isAnswered
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {submitError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {submitError}
        </div>
      )}

      {/* Kartu Pertanyaan Aktif */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
            Soal {currentIndex + 1} dari {questions.length}
          </span>
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 mt-1">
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
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm flex items-center gap-3 cursor-pointer transition ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-medium'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {OPTION_LETTERS[optIdx]}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Tombol Navigasi */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Sebelumnya
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium cursor-pointer"
            >
              Berikutnya
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitQuiz}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Mengumpulkan...' : 'Selesai & Lihat Skor'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
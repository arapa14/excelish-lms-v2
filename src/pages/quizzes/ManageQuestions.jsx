import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  Loader2,
  HelpCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  ModalShell,
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '../../components/ui/MotionPrimitives';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function QuestionFormModal({ initialData, nextOrder, onClose, onSubmit }) {
  const isEdit = Boolean(initialData);

  const [questionText, setQuestionText] = useState(initialData?.question_text ?? '');
  const [options, setOptions] = useState(() => {
    if (Array.isArray(initialData?.options) && initialData.options.length >= 2) {
      const padded = [...initialData.options];
      while (padded.length < 4) padded.push('');
      return padded.slice(0, 4);
    }
    return ['', '', '', ''];
  });
  const [correctIndex, setCorrectIndex] = useState(initialData?.correct_option_index ?? 0);
  const [explanation, setExplanation] = useState(initialData?.explanation ?? '');
  const [orderIndex, setOrderIndex] = useState(initialData?.order_index ?? nextOrder);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleOptionChange = (idx, value) => {
    setOptions((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedOptions = options.map((o) => o.trim());

    if (!questionText.trim()) {
      setError('Teks pertanyaan wajib diisi.');
      return;
    }
    if (cleanedOptions.some((o) => !o)) {
      setError('Semua 4 pilihan jawaban (A–D) wajib diisi.');
      return;
    }

    setSaving(true);
    setError('');

    const res = await onSubmit({
      question_text: questionText.trim(),
      options: cleanedOptions,
      correct_option_index: Number(correctIndex),
      explanation: explanation.trim() || null,
      order_index: Number(orderIndex) || 0,
    });

    setSaving(false);

    if (res?.error) {
      setError(res.error.message || 'Gagal menyimpan pertanyaan.');
      return;
    }

    onClose();
  };

  return (
    <ModalShell onClose={onClose} maxWidth="max-w-xl">
      <div className="p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-50">
              {isEdit ? 'Edit Butir Soal' : 'Tambah Butir Soal'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Tulis pertanyaan, 4 pilihan jawaban, kunci benar, dan pembahasan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Pertanyaan
              </label>
              <textarea
                rows={3}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Tulis pertanyaan di sini..."
                className="input-dark resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Urutan</label>
              <input
                type="number"
                min={1}
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
                className="input-dark tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Pilihan Jawaban (pilih radio untuk kunci jawaban)
            </label>
            <div className="space-y-2.5">
              {OPTION_LETTERS.map((letter, idx) => {
                const isSelected = correctIndex === idx;
                return (
                  <div key={letter} className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="correct_option"
                      checked={isSelected}
                      onChange={() => setCorrectIndex(idx)}
                      className="w-4 h-4 accent-sky-500 cursor-pointer shrink-0"
                      title={`Tandai opsi ${letter} sebagai jawaban benar`}
                    />
                    <span
                      className={`text-xs font-bold w-5 ${
                        isSelected ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {letter}.
                    </span>
                    <input
                      type="text"
                      required
                      value={options[idx]}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Pilihan jawaban ${letter}`}
                      className={`input-dark !py-2 ${
                        isSelected ? '!border-emerald-400/50 !bg-emerald-500/[0.08]' : ''
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Pembahasan (opsional)
            </label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Jelaskan alasan jawaban tersebut benar..."
              className="input-dark resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.07]">
            <button type="button" onClick={onClose} className="btn-secondary">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Menyimpan...' : 'Simpan Soal'}
            </button>
          </div>
        </form>
      </div>
    </ModalShell>
  );
}

export default function ManageQuestions() {
  const { quizId } = useParams();

  const [state, setState] = useState({
    loadedId: null,
    quiz: null,
    questions: [],
    error: '',
  });
  const [modal, setModal] = useState({ open: false, data: null });

  useEffect(() => {
    if (!quizId) return;
    let cancelled = false;

    async function load() {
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

      setState({
        loadedId: quizId,
        quiz: quizRes.data ?? null,
        questions: questionsRes.data ?? [],
        error: quizRes.error?.message || questionsRes.error?.message || '',
      });
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [quizId]);

  const loading = state.loadedId !== quizId;
  const { quiz, questions, error } = state;

  const sortQuestions = (list) =>
    [...list].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));

  const handleSaveQuestion = async (payload) => {
    if (modal.data) {
      const { data, error: updateError } = await supabase
        .from('questions')
        .update(payload)
        .eq('id', modal.data.id)
        .select('id, question_text, options, correct_option_index, explanation, order_index')
        .single();

      if (updateError) return { error: updateError };

      setState((prev) => ({
        ...prev,
        questions: sortQuestions(prev.questions.map((q) => (q.id === modal.data.id ? data : q))),
      }));
      return { data, error: null };
    }

    const { data, error: insertError } = await supabase
      .from('questions')
      .insert({ ...payload, quiz_id: quizId })
      .select('id, question_text, options, correct_option_index, explanation, order_index')
      .single();

    if (insertError) return { error: insertError };

    setState((prev) => ({
      ...prev,
      questions: sortQuestions([...prev.questions, data]),
    }));
    return { data, error: null };
  };

  const handleDelete = async (q) => {
    if (!window.confirm('Hapus butir soal ini?')) return;
    const { error: deleteError } = await supabase.from('questions').delete().eq('id', q.id);
    if (deleteError) {
      alert(`Gagal menghapus soal: ${deleteError.message}`);
      return;
    }
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((item) => item.id !== q.id),
    }));
  };

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-sky-400" />
      </div>
    );
  }

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            to="/quizzes"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-sky-300 mb-3 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Daftar Paket Soal
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gradient tracking-tight">
            {quiz?.title || 'Kelola Soal'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Total <span className="text-slate-200 font-semibold">{questions.length}</span> butir
            pertanyaan pada paket latihan ini.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModal({ open: true, data: null })}
          className="btn-primary shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Pertanyaan
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm text-rose-300">
          {error}
        </div>
      )}

      {questions.length === 0 ? (
        <div className="glass-card border-dashed py-16 text-center px-4">
          <HelpCircle className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-200">Belum ada butir soal</p>
          <p className="text-xs text-slate-400 mt-1">
            Klik tombol "Tambah Pertanyaan" untuk mulai menyusun kuis ini.
          </p>
        </div>
      ) : (
        <StaggerContainer className="space-y-4">
          {questions.map((q, idx) => {
            const opts = Array.isArray(q.options) ? q.options : [];
            return (
              <StaggerItem key={q.id}>
                <div className="glass-card glass-card-hover p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-400/25 mb-2">
                        Soal #{idx + 1} · Urutan {q.order_index}
                      </span>
                      <p className="text-sm font-semibold text-slate-100 leading-relaxed">
                        {q.question_text}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setModal({ open: true, data: q })}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-white/[0.06] cursor-pointer transition"
                        title="Edit soal"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(q)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition"
                        title="Hapus soal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {opts.map((opt, optIdx) => {
                      const isRight = optIdx === q.correct_option_index;
                      return (
                        <div
                          key={optIdx}
                          className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                            isRight
                              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 font-medium'
                              : 'border-white/[0.07] bg-white/[0.02] text-slate-400'
                          }`}
                        >
                          {isRight && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          )}
                          <span className="font-bold">{OPTION_LETTERS[optIdx]}.</span>
                          <span className="truncate">{opt}</span>
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <p className="text-xs text-slate-300 bg-sky-500/[0.07] border border-sky-400/15 px-3.5 py-2.5 rounded-xl leading-relaxed">
                      <span className="font-semibold text-sky-300">Pembahasan: </span>
                      {q.explanation}
                    </p>
                  )}
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      <AnimatePresence>
        {modal.open && (
          <QuestionFormModal
            key={modal.data?.id ?? 'new'}
            initialData={modal.data}
            nextOrder={questions.length + 1}
            onClose={() => setModal({ open: false, data: null })}
            onSubmit={handleSaveQuestion}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
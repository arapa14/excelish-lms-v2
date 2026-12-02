import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  Loader2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">
            {isEdit ? 'Edit Butir Soal' : 'Tambah Butir Soal'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-sm font-medium text-slate-700 mb-1">Pertanyaan</label>
              <textarea
                rows={3}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Tulis pertanyaan di sini..."
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Urutan</label>
              <input
                type="number"
                min={1}
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Pilihan Jawaban (pilih radio untuk kunci jawaban)
            </label>
            <div className="space-y-2.5">
              {OPTION_LETTERS.map((letter, idx) => (
                <div key={letter} className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="correct_option"
                    checked={correctIndex === idx}
                    onChange={() => setCorrectIndex(idx)}
                    className="w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
                    title={`Tandai opsi ${letter} sebagai jawaban benar`}
                  />
                  <span className="text-xs font-bold text-slate-500 w-4">{letter}.</span>
                  <input
                    type="text"
                    required
                    value={options[idx]}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Pilihan jawaban ${letter}`}
                    className={`flex-1 px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      correctIndex === idx
                        ? 'border-emerald-400 bg-emerald-50/40'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Pembahasan (opsional)
            </label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Jelaskan alasan jawaban tersebut benar..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Menyimpan...' : 'Simpan Soal'}
            </button>
          </div>
        </form>
      </div>
    </div>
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
      <div className="py-20 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/quizzes"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Daftar Paket Soal
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Soal: {quiz?.title || 'Paket Soal'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Total {questions.length} butir pertanyaan pada paket ini.
          </p>
        </div>

        <button
          onClick={() => setModal({ open: true, data: null })}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          Tambah Pertanyaan
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {questions.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl py-14 text-center px-4">
          <p className="text-sm font-medium text-slate-700">Belum ada butir soal</p>
          <p className="text-xs text-slate-500 mt-1">
            Klik tombol "Tambah Pertanyaan" untuk mulai menyusun kuis ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const opts = Array.isArray(q.options) ? q.options : [];
            return (
              <div
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-emerald-700">
                      Soal #{idx + 1} (Urutan {q.order_index})
                    </span>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {q.question_text}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setModal({ open: true, data: q })}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Edit soal"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(q)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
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
                        className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 ${
                          isRight
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {isRight && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                        <span className="font-bold">{OPTION_LETTERS[optIdx]}.</span>
                        <span className="truncate">{opt}</span>
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <p className="text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg">
                    <span className="font-semibold text-slate-700">Pembahasan:</span> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {modal.open && (
        <QuestionFormModal
          key={modal.data?.id ?? 'new'}
          initialData={modal.data}
          nextOrder={questions.length + 1}
          onClose={() => setModal({ open: false, data: null })}
          onSubmit={handleSaveQuestion}
        />
      )}
    </div>
  );
}
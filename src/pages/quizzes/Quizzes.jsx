import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Play,
  ListChecks,
  Pencil,
  Trash2,
  BookOpen,
  Award,
  HelpCircle,
  Loader2,
  ClipboardCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useQuizzes } from '../../hooks/useQuizzes';
import QuizFormModal from '../../components/quizzes/QuizFormModal';

export default function Quizzes() {
  const { user, isAdmin } = useAuth();
  const { quizzes, modules, attemptsMap, loading, error, addQuiz, updateQuiz, deleteQuiz } =
    useQuizzes(user?.id);

  const [search, setSearch] = useState('');
  const [formModal, setFormModal] = useState({ open: false, data: null });

  const filteredQuizzes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return quizzes;
    return quizzes.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.modules?.title || '').toLowerCase().includes(q)
    );
  }, [quizzes, search]);

  const handleSave = async (payload) => {
    if (formModal.data) {
      return updateQuiz(formModal.data.id, payload);
    }
    return addQuiz(payload);
  };

  const handleDelete = async (quiz) => {
    if (
      !window.confirm(
        `Hapus paket soal "${quiz.title}"? Semua butir soal dan riwayat nilainya juga akan terhapus.`
      )
    ) {
      return;
    }
    const { error: deleteError } = await deleteQuiz(quiz.id);
    if (deleteError) {
      alert(`Gagal menghapus paket soal: ${deleteError.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Latihan Soal</h1>
          <p className="text-sm text-slate-500 mt-1">
            {isAdmin
              ? 'Buat paket kuis dan kelola butir pertanyaan pilihan ganda beserta pembahasannya.'
              : 'Uji pemahamanmu dari modul yang telah dipelajari dan pantau skor terbaikmu.'}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setFormModal({ open: true, data: null })}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer transition"
          >
            <Plus className="w-4 h-4" />
            Buat Paket Soal
          </button>
        )}
      </div>

      {/* Pencarian */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari paket soal atau modul..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Grid Paket Soal */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
        </div>
      ) : filteredQuizzes.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 text-center px-4">
          <ClipboardCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700">Belum ada paket soal</p>
          <p className="text-xs text-slate-500 mt-1">
            {search ? 'Tidak ada paket soal yang cocok dengan pencarian.' : 'Paket soal akan tampil di sini.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuizzes.map((quiz) => {
            const questionCount = quiz.questions?.[0]?.count ?? 0;
            const attempt = attemptsMap[quiz.id];

            return (
              <article
                key={quiz.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:shadow-sm transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    {quiz.modules?.title ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 max-w-[75%] truncate">
                        <BookOpen className="w-3 h-3 shrink-0" />
                        <span className="truncate">{quiz.modules.title}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                        Umum
                      </span>
                    )}

                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => setFormModal({ open: true, data: quiz })}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                          title="Edit paket soal"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(quiz)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Hapus paket soal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h2 className="text-base font-semibold text-slate-900 mb-1.5">{quiz.title}</h2>
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {quiz.description || 'Tidak ada deskripsi tambahan.'}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                      {questionCount} soal
                    </span>
                    {attempt && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <Award className="w-3.5 h-3.5" />
                        Terbaik: {Math.round(attempt.bestScore)}% ({attempt.count}x)
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  {questionCount > 0 ? (
                    <Link
                      to={`/quizzes/${quiz.id}/take`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition"
                    >
                      <Play className="w-3.5 h-3.5" />
                      {attempt ? 'Kerjakan Ulang' : 'Mulai Latihan'}
                    </Link>
                  ) : (
                    <span className="flex-1 text-center px-3 py-2 rounded-lg bg-slate-100 text-slate-400 text-xs font-medium">
                      Belum ada butir soal
                    </span>
                  )}

                  {isAdmin && (
                    <Link
                      to={`/quizzes/${quiz.id}/manage`}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition"
                    >
                      <ListChecks className="w-3.5 h-3.5" />
                      Kelola Soal
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {formModal.open && (
        <QuizFormModal
          key={formModal.data?.id ?? 'new'}
          initialData={formModal.data}
          modules={modules}
          onClose={() => setFormModal({ open: false, data: null })}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
}
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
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
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useQuizzes } from '../../hooks/useQuizzes';
import QuizFormModal from '../../components/quizzes/QuizFormModal';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '../../components/ui/MotionPrimitives';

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
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-400/20 text-[11px] font-medium text-sky-300 mb-3">
            <Sparkles className="w-3 h-3" />
            {isAdmin ? 'Quiz Bank Manager' : 'Interactive Practice'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gradient tracking-tight">
            Latihan Soal
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            {isAdmin
              ? 'Buat paket latihan dan kelola butir pertanyaan pilihan ganda beserta pembahasannya.'
              : 'Uji pemahamanmu dari modul yang telah dipelajari dan tingkatkan skor terbaikmu.'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setFormModal({ open: true, data: null })}
            className="btn-primary shrink-0"
          >
            <Plus className="w-4 h-4" />
            Buat Paket Soal
          </button>
        )}
      </div>

      {/* Pencarian */}
      <div className="glass-card p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari paket soal atau modul terkait..."
            className="input-dark !pl-10 !pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Bersihkan pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Grid Paket Soal */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-sky-400" />
        </div>
      ) : filteredQuizzes.length === 0 ? (
        <div className="glass-card border-dashed py-16 text-center px-4">
          <ClipboardCheck className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-200">Belum ada paket soal</p>
          <p className="text-xs text-slate-400 mt-1">
            {search
              ? 'Tidak ada paket soal yang cocok dengan kata kunci tersebut.'
              : 'Paket latihan soal yang tersedia akan muncul di sini.'}
          </p>
        </div>
      ) : (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuizzes.map((quiz) => {
            const questionCount = quiz.questions?.[0]?.count ?? 0;
            const attempt = attemptsMap[quiz.id];

            return (
              <StaggerItem key={quiz.id} className="h-full">
                <article className="glass-card glass-card-hover p-5 h-full flex flex-col justify-between gap-5 relative overflow-hidden group">
                  <div className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-cyan-500/15 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-2 mb-3.5">
                      {quiz.modules?.title ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/15 text-sky-300 border border-sky-400/25 max-w-[75%] truncate">
                          <BookOpen className="w-3 h-3 shrink-0" />
                          <span className="truncate">{quiz.modules.title}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.06] text-slate-300 border border-white/[0.1]">
                          Umum
                        </span>
                      )}

                      {isAdmin && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setFormModal({ open: true, data: quiz })}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-white/[0.06] cursor-pointer transition"
                            title="Edit paket soal"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(quiz)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition"
                            title="Hapus paket soal"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-slate-50 group-hover:text-sky-200 transition-colors mb-2 leading-snug">
                      {quiz.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-400 line-clamp-2">
                      {quiz.description || 'Tidak ada deskripsi tambahan.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 mt-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-slate-300 tabular-nums">
                        <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                        {questionCount} soal
                      </span>
                      {attempt && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-xs text-emerald-300 font-medium tabular-nums">
                          <Award className="w-3.5 h-3.5" />
                          Terbaik: {Math.round(attempt.bestScore)}% ({attempt.count}x)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-white/[0.07] flex items-center gap-2.5">
                    {questionCount > 0 ? (
                      <Link
                        to={`/quizzes/${quiz.id}/take`}
                        className="btn-primary flex-1 !py-2 !text-xs"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {attempt ? 'Kerjakan Ulang' : 'Mulai Latihan'}
                      </Link>
                    ) : (
                      <span className="flex-1 text-center px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] text-slate-500 text-xs font-medium">
                        Belum ada butir soal
                      </span>
                    )}

                    {isAdmin && (
                      <Link
                        to={`/quizzes/${quiz.id}/manage`}
                        className="btn-secondary !px-3.5 !py-2 !text-xs"
                      >
                        <ListChecks className="w-3.5 h-3.5 text-sky-400" />
                        Kelola Soal
                      </Link>
                    )}
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      <AnimatePresence>
        {formModal.open && (
          <QuizFormModal
            key={formModal.data?.id ?? 'new'}
            initialData={formModal.data}
            modules={modules}
            onClose={() => setFormModal({ open: false, data: null })}
            onSubmit={handleSave}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
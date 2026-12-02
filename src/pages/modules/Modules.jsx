import { useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  Plus,
  Search,
  FileText,
  Eye,
  Download,
  Pencil,
  Trash2,
  Loader2,
  BookOpen,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useModules, getModuleDownloadUrl } from '../../hooks/useModules';
import ModuleFormModal from '../../components/modules/ModuleFormModal';
import PdfPreviewModal from '../../components/modules/PdfPreviewModal';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '../../components/ui/MotionPrimitives';

function getCategoryStyle(category = '') {
  const key = category.toLowerCase();
  if (key.includes('grammar')) {
    return 'bg-sky-500/15 text-sky-300 border-sky-400/25';
  }
  if (key.includes('vocab')) {
    return 'bg-violet-500/15 text-violet-300 border-violet-400/25';
  }
  if (key.includes('excel')) {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25';
  }
  if (key.includes('read')) {
    return 'bg-amber-500/15 text-amber-300 border-amber-400/25';
  }
  return 'bg-cyan-500/15 text-cyan-300 border-cyan-400/25';
}

export default function Modules() {
  const { user, isAdmin } = useAuth();
  const { modules, loading, error, addModule, updateModule, deleteModule } = useModules(user?.id);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [formModal, setFormModal] = useState({ open: false, data: null });
  const [previewModule, setPreviewModule] = useState(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(modules.map((m) => m.category || 'General')));
    return ['Semua', ...unique];
  }, [modules]);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return modules.filter((m) => {
      const matchCat =
        selectedCategory === 'Semua' || (m.category || 'General') === selectedCategory;
      const matchText =
        !q ||
        m.title.toLowerCase().includes(q) ||
        (m.description || '').toLowerCase().includes(q) ||
        (m.category || '').toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [modules, search, selectedCategory]);

  const handleSave = async (payload) => {
    if (formModal.data) {
      return updateModule(formModal.data, payload);
    }
    return addModule(payload);
  };

  const handleDelete = async (moduleItem) => {
    if (!window.confirm(`Hapus modul "${moduleItem.title}"? File PDF terkait juga akan dihapus.`)) {
      return;
    }
    const { error: deleteError } = await deleteModule(moduleItem);
    if (deleteError) {
      alert(`Gagal menghapus modul: ${deleteError.message}`);
    }
  };

  return (
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-400/20 text-[11px] font-medium text-sky-300 mb-3">
            <Sparkles className="w-3 h-3" />
            {isAdmin ? 'Module Management' : 'Digital Library'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gradient tracking-tight">
            Modul Pembelajaran
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            {isAdmin
              ? 'Kelola materi pembelajaran dan unggah file PDF resmi untuk seluruh siswa.'
              : 'Baca langsung di browser atau unduh modul materi pembelajaran Excelish.'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setFormModal({ open: true, data: null })}
            className="btn-primary shrink-0"
          >
            <Plus className="w-4 h-4" />
            Tambah Modul
          </button>
        )}
      </div>

      {/* Search & Category Filter */}
      <div className="glass-card p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul, kategori, atau isi deskripsi modul..."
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

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-medium border cursor-pointer transition-all ${
                  active
                    ? 'bg-sky-500/15 text-sky-300 border-sky-400/35 shadow-[0_0_16px_-4px_rgba(56,189,248,0.45)]'
                    : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-slate-200 hover:bg-white/[0.06]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Grid Modul */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-sky-400" />
        </div>
      ) : filteredModules.length === 0 ? (
        <div className="glass-card border-dashed py-16 text-center px-4">
          <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-200">Tidak ada modul ditemukan</p>
          <p className="text-xs text-slate-400 mt-1">
            {search || selectedCategory !== 'Semua'
              ? 'Coba ubah kata kunci pencarian atau pilih kategori lain.'
              : 'Belum ada materi yang ditambahkan.'}
          </p>
        </div>
      ) : (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredModules.map((mod) => {
            const downloadUrl = getModuleDownloadUrl(mod.file_url, mod.title);
            return (
              <StaggerItem key={mod.id} className="h-full">
                <article className="glass-card glass-card-hover p-5 h-full flex flex-col justify-between gap-5 relative overflow-hidden group">
                  {/* Subtle hover spotlight */}
                  <div className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-sky-500/15 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-2 mb-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${getCategoryStyle(
                          mod.category
                        )}`}
                      >
                        {mod.category || 'General'}
                      </span>

                      {isAdmin && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setFormModal({ open: true, data: mod })}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-white/[0.06] cursor-pointer transition"
                            title="Edit modul"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(mod)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition"
                            title="Hapus modul"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-slate-50 group-hover:text-sky-200 transition-colors mb-2 leading-snug">
                      {mod.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-400 line-clamp-3">
                      {mod.description || 'Tidak ada deskripsi tambahan.'}
                    </p>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-2.5">
                    {mod.file_url ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setPreviewModule(mod)}
                          className="btn-primary flex-1 !py-2 !text-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Baca PDF
                        </button>
                        <a
                          href={downloadUrl}
                          className="btn-secondary !px-3.5 !py-2 !text-xs"
                          title="Unduh PDF"
                        >
                          <Download className="w-3.5 h-3.5 text-sky-400" />
                          Unduh
                        </a>
                      </>
                    ) : (
                      <div className="w-full flex items-center gap-2 text-xs text-slate-500 py-1">
                        <FileText className="w-4 h-4" />
                        <span>Belum ada file PDF terlampir</span>
                      </div>
                    )}
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* Modal Tambah / Edit (Admin) */}
      <AnimatePresence>
        {formModal.open && (
          <ModuleFormModal
            key={formModal.data?.id ?? 'new'}
            initialData={formModal.data}
            onClose={() => setFormModal({ open: false, data: null })}
            onSubmit={handleSave}
          />
        )}
      </AnimatePresence>

      {/* Modal Preview PDF */}
      <AnimatePresence>
        {previewModule && (
          <PdfPreviewModal
            moduleItem={previewModule}
            onClose={() => setPreviewModule(null)}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
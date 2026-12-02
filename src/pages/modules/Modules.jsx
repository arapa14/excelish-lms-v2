import { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useModules, getModuleDownloadUrl } from '../../hooks/useModules';
import ModuleFormModal from '../../components/modules/ModuleFormModal';
import PdfPreviewModal from '../../components/modules/PdfPreviewModal';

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
      const matchCat = selectedCategory === 'Semua' || (m.category || 'General') === selectedCategory;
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Modul Pembelajaran</h1>
          <p className="text-sm text-slate-500 mt-1">
            {isAdmin
              ? 'Kelola materi pembelajaran dan unggah file PDF untuk siswa.'
              : 'Pelajari dan unduh materi pembelajaran yang tersedia.'}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setFormModal({ open: true, data: null })}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer transition"
          >
            <Plus className="w-4 h-4" />
            Tambah Modul
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau deskripsi modul..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Grid Modul */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
        </div>
      ) : filteredModules.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 text-center px-4">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700">Tidak ada modul ditemukan</p>
          <p className="text-xs text-slate-500 mt-1">
            {search || selectedCategory !== 'Semua'
              ? 'Coba ubah kata kunci pencarian atau pilih kategori lain.'
              : 'Belum ada materi yang ditambahkan.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredModules.map((mod) => {
            const downloadUrl = getModuleDownloadUrl(mod.file_url, mod.title);
            return (
              <article
                key={mod.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:shadow-sm transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                      {mod.category || 'General'}
                    </span>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setFormModal({ open: true, data: mod })}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                          title="Edit modul"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(mod)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Hapus modul"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h2 className="text-base font-semibold text-slate-900 mb-1.5">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-slate-600 line-clamp-3">
                    {mod.description || 'Tidak ada deskripsi tambahan.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  {mod.file_url ? (
                    <>
                      <button
                        onClick={() => setPreviewModule(mod)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium cursor-pointer transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Baca PDF
                      </button>
                      <a
                        href={downloadUrl}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition"
                        title="Unduh PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Unduh
                      </a>
                    </>
                  ) : (
                    <div className="w-full flex items-center gap-2 text-xs text-slate-400 py-1">
                      <FileText className="w-4 h-4" />
                      <span>Belum ada file PDF terlampir</span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit (Admin) */}
      {formModal.open && (
        <ModuleFormModal
          key={formModal.data?.id ?? 'new'}
          initialData={formModal.data}
          onClose={() => setFormModal({ open: false, data: null })}
          onSubmit={handleSave}
        />
      )}

      {/* Modal Preview PDF */}
      {previewModule && (
        <PdfPreviewModal
          moduleItem={previewModule}
          onClose={() => setPreviewModule(null)}
        />
      )}
    </div>
  );
}
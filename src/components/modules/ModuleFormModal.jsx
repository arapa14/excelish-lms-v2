import { useState } from 'react';
import { X, Upload, FileText, Trash2, Loader2 } from 'lucide-react';

const PRESET_CATEGORIES = ['Grammar', 'Vocabulary', 'Reading', 'Excel', 'General'];

export default function ModuleFormModal({ initialData, onClose, onSubmit }) {
  const isEdit = Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title ?? '');
  const [category, setCategory] = useState(initialData?.category ?? 'General');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [file, setFile] = useState(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] ?? null;
    setError('');
    if (!selected) {
      setFile(null);
      return;
    }
    if (selected.type !== 'application/pdf') {
      setError('Hanya file berformat PDF yang diperbolehkan.');
      e.target.value = '';
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError('Ukuran file PDF maksimal 10 MB.');
      e.target.value = '';
      return;
    }
    setFile(selected);
    setRemoveFile(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul modul wajib diisi.');
      return;
    }

    setSaving(true);
    setError('');

    const res = await onSubmit({
      title,
      description,
      category,
      file,
      removeFile,
    });

    setSaving(false);

    if (res?.error) {
      setError(res.error.message || 'Gagal menyimpan modul.');
      return;
    }

    onClose();
  };

  const hasExistingFile = Boolean(initialData?.file_url && !removeFile && !file);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">
            {isEdit ? 'Edit Modul' : 'Tambah Modul Baru'}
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
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Judul Modul</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Basic English Tenses"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
            <input
              type="text"
              list="module-categories"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Pilih atau ketik kategori baru"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <datalist id="module-categories">
              {PRESET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ringkasan materi yang dipelajari dalam modul ini..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              File Materi (PDF, maks. 10 MB)
            </label>

            {hasExistingFile && (
              <div className="mb-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs text-slate-700 truncate">
                    {initialData.file_url}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setRemoveFile(true)}
                  className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus PDF
                </button>
              </div>
            )}

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-5 cursor-pointer transition bg-slate-50/50">
              <Upload className="w-6 h-6 text-slate-400 mb-1.5" />
              <span className="text-sm font-medium text-slate-700">
                {file ? file.name : hasExistingFile ? 'Klik untuk mengganti file PDF' : 'Pilih file PDF'}
              </span>
              <span className="text-xs text-slate-500 mt-0.5">
                {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Format .pdf'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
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
              {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Buat Modul'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
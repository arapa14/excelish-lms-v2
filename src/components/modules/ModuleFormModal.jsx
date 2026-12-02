import { useState } from 'react';
import { X, Upload, FileText, Trash2, Loader2, CheckCircle2 } from 'lucide-react';
import { ModalShell } from '../ui/MotionPrimitives';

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
    <ModalShell onClose={onClose} maxWidth="max-w-lg">
      <div className="p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-50">
              {isEdit ? 'Edit Modul' : 'Tambah Modul Baru'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Lengkapi informasi materi dan lampirkan dokumen PDF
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
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Judul Modul
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Modul Ajar Grammar Excelish"
              className="input-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Kategori</label>
            <input
              type="text"
              list="module-categories"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Pilih atau ketik kategori baru"
              className="input-dark"
            />
            <datalist id="module-categories">
              {PRESET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Deskripsi</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ringkasan materi yang dipelajari dalam modul ini..."
              className="input-dark resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              File Materi (PDF, maks. 10 MB)
            </label>

            {hasExistingFile && (
              <div className="mb-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-1.5 rounded-lg bg-sky-500/15 text-sky-400 shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-slate-300 truncate">
                    {initialData.file_url}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setRemoveFile(true)}
                  className="text-xs text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 shrink-0 cursor-pointer transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus
                </button>
              </div>
            )}

            <label
              className={`flex flex-col items-center justify-center border border-dashed rounded-xl p-5 cursor-pointer transition ${
                file
                  ? 'border-emerald-400/50 bg-emerald-500/[0.06]'
                  : 'border-white/[0.15] hover:border-sky-400/50 bg-slate-950/40 hover:bg-sky-500/[0.04]'
              }`}
            >
              {file ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 mb-1.5" />
              ) : (
                <Upload className="w-6 h-6 text-slate-400 mb-1.5" />
              )}
              <span className="text-sm font-medium text-slate-200 text-center break-all">
                {file
                  ? file.name
                  : hasExistingFile
                  ? 'Klik untuk mengganti file PDF'
                  : 'Pilih file PDF dari perangkat'}
              </span>
              <span className="text-xs text-slate-500 mt-1">
                {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Format .pdf (maks. 10 MB)'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.07]">
            <button type="button" onClick={onClose} className="btn-secondary">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Buat Modul'}
            </button>
          </div>
        </form>
      </div>
    </ModalShell>
  );
}
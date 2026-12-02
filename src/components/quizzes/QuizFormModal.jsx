import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { ModalShell } from '../ui/MotionPrimitives';

export default function QuizFormModal({ initialData, modules, onClose, onSubmit }) {
  const isEdit = Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [moduleId, setModuleId] = useState(initialData?.module_id ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul paket soal wajib diisi.');
      return;
    }

    setSaving(true);
    setError('');

    const res = await onSubmit({
      title,
      description,
      module_id: moduleId || null,
    });

    setSaving(false);

    if (res?.error) {
      setError(res.error.message || 'Gagal menyimpan paket soal.');
      return;
    }

    onClose();
  };

  return (
    <ModalShell onClose={onClose} maxWidth="max-w-md">
      <div className="p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-50">
              {isEdit ? 'Edit Paket Soal' : 'Buat Paket Soal Baru'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Atur judul paket latihan dan kaitkan dengan modul pembelajaran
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
              Judul Paket Soal
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Latihan Grammar Excelish"
              className="input-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Terkait Modul (opsional)
            </label>
            <select
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
              className="input-dark"
            >
              <option value="" className="bg-[#0B1324] text-slate-300">
                -- Tidak terikat modul --
              </option>
              {modules.map((mod) => (
                <option key={mod.id} value={mod.id} className="bg-[#0B1324] text-slate-100">
                  {mod.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Deskripsi</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Penjelasan singkat materi yang diujikan..."
              className="input-dark resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.07]">
            <button type="button" onClick={onClose} className="btn-secondary">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Buat Paket'}
            </button>
          </div>
        </form>
      </div>
    </ModalShell>
  );
}
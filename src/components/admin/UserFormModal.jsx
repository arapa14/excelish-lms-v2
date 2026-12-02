import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { ModalShell } from '../ui/MotionPrimitives';
import PasswordInput from '../ui/PasswordInput';

export default function UserFormModal({ initialData, isSelf, onClose, onSubmit }) {
  const isEdit = Boolean(initialData);

  const [fullName, setFullName] = useState(initialData?.full_name ?? '');
  const [email, setEmail] = useState(initialData?.email ?? '');
  const [role, setRole] = useState(initialData?.role ?? 'user');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim()) {
      setError('Nama lengkap dan email wajib diisi.');
      return;
    }

    if (!isEdit && password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    if (isEdit && password && password.length < 6) {
      setError('Password baru minimal 6 karakter.');
      return;
    }

    setSaving(true);

    const res = await onSubmit({
      full_name: fullName.trim(),
      email: email.trim(),
      role,
      password: password || undefined,
    });

    setSaving(false);

    if (res?.error) {
      setError(res.error.message || 'Gagal menyimpan data user.');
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
              {isEdit ? 'Edit User' : 'Tambah User Baru'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isEdit
                ? 'Perbarui profil, hak akses, atau atur ulang password'
                : 'Buat akun baru yang langsung aktif tanpa verifikasi email'}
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
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama lengkap user"
              className="input-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@email.com"
              className="input-dark"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Role</label>
            <select
              value={role}
              disabled={isSelf}
              onChange={(e) => setRole(e.target.value)}
              className="input-dark disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="user" className="bg-[#0B1324] text-slate-100">
                User (Siswa)
              </option>
              <option value="admin" className="bg-[#0B1324] text-slate-100">
                Admin
              </option>
            </select>
            {isSelf && (
              <p className="text-[11px] text-slate-500 mt-1.5">
                Role akun sendiri tidak dapat diubah agar tidak terkunci dari panel admin.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {isEdit ? 'Password Baru (opsional)' : 'Password'}
            </label>
            <PasswordInput
              required={!isEdit}
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isEdit ? 'Kosongkan jika tidak ingin mengubah' : 'Minimal 6 karakter'}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.07]">
            <button type="button" onClick={onClose} className="btn-secondary">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Buat User'}
            </button>
          </div>
        </form>
      </div>
    </ModalShell>
  );
}
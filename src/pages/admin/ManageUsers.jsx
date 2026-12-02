import { useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  UserPlus,
  Search,
  Pencil,
  Trash2,
  Shield,
  User as UserIcon,
  Loader2,
  Users,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useUsers } from '../../hooks/useUsers';
import UserFormModal from '../../components/admin/UserFormModal';
import StatCard from '../../components/dashboard/StatCard';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '../../components/ui/MotionPrimitives';

function formatDate(isoString) {
  if (!isoString) return '-';
  return new Date(isoString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ManageUsers() {
  const { user: currentUser } = useAuth();
  const { users, loading, error, createUser, updateUser, deleteUser } = useUsers();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [modal, setModal] = useState({ open: false, data: null });
  const [deletingId, setDeletingId] = useState(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      const matchQuery =
        !q ||
        (u.full_name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q);
      return matchRole && matchQuery;
    });
  }, [users, search, roleFilter]);

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const studentCount = users.length - adminCount;

  const handleSave = async (payload) => {
    if (modal.data) {
      return updateUser(modal.data.id, payload);
    }
    return createUser(payload);
  };

  const handleDelete = async (targetUser) => {
    if (
      !window.confirm(
        `Hapus akun "${targetUser.full_name}" (${targetUser.email})? Seluruh task dan riwayat kuis user ini juga akan terhapus permanen.`
      )
    ) {
      return;
    }

    setDeletingId(targetUser.id);
    const { error: deleteError } = await deleteUser(targetUser.id);
    setDeletingId(null);

    if (deleteError) {
      alert(`Gagal menghapus user: ${deleteError.message}`);
    }
  };

  return (
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/25 text-[11px] font-medium text-amber-300 mb-3">
            <Sparkles className="w-3 h-3" />
            Access Control Panel
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gradient tracking-tight">
            Manajemen User
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            Kelola akun siswa, hak akses admin, dan kredensial pengguna Excelish LMS.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModal({ open: true, data: null })}
          className="btn-primary shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Tambah User
        </button>
      </div>

      {/* Ringkasan Statistik User */}
      <StaggerContainer className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StaggerItem>
          <StatCard
            title="Total Pengguna"
            value={loading ? '…' : users.length}
            subtitle="Semua akun terdaftar"
            icon={Users}
            accent="sky"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Administrator"
            value={loading ? '…' : adminCount}
            subtitle="Akses penuh sistem"
            icon={Shield}
            accent="amber"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Siswa / User"
            value={loading ? '…' : studentCount}
            subtitle="Peserta pembelajaran"
            icon={UserIcon}
            accent="emerald"
          />
        </StaggerItem>
      </StaggerContainer>

      {/* Pencarian & Filter */}
      <div className="glass-card p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau email pengguna..."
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
          {[
            { key: 'all', label: `Semua (${users.length})` },
            { key: 'admin', label: `Admin (${adminCount})` },
            { key: 'user', label: `User (${studentCount})` },
          ].map((tab) => {
            const active = roleFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRoleFilter(tab.key)}
                className={`px-3.5 py-2 rounded-full text-xs font-medium border cursor-pointer transition-all ${
                  active
                    ? 'bg-sky-500/15 text-sky-300 border-sky-400/35 shadow-[0_0_16px_-4px_rgba(56,189,248,0.45)]'
                    : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-slate-200 hover:bg-white/[0.06]'
                }`}
              >
                {tab.label}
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

      {/* Tabel Daftar User */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-sky-400" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center px-4">
            <Users className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-200">
              Tidak ada pengguna ditemukan
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Coba ubah kata kunci pencarian atau pilih filter role lain.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Pengguna</th>
                  <th className="py-3.5 px-5">Role</th>
                  <th className="py-3.5 px-5">Bergabung</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {filteredUsers.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  const isDeleting = deletingId === u.id;

                  return (
                    <tr key={u.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 border ${
                              u.role === 'admin'
                                ? 'bg-amber-500/15 text-amber-300 border-amber-400/25'
                                : 'bg-sky-500/15 text-sky-300 border-sky-400/25'
                            }`}
                          >
                            {getInitials(u.full_name || u.email)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-100 flex items-center gap-2">
                              <span className="truncate">{u.full_name}</span>
                              {isSelf && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 shrink-0">
                                  Kamu
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        {u.role === 'admin' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-400/25">
                            <Shield className="w-3 h-3" />
                            Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-400/25">
                            <UserIcon className="w-3 h-3" />
                            User
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-xs text-slate-400 whitespace-nowrap tabular-nums">
                        {formatDate(u.created_at)}
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setModal({ open: true, data: u })}
                            className="p-2 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-white/[0.06] cursor-pointer transition"
                            title="Edit user"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf || isDeleting}
                            onClick={() => handleDelete(u)}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition"
                            title={isSelf ? 'Tidak bisa menghapus akun sendiri' : 'Hapus user'}
                          >
                            {isDeleting ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {modal.open && (
          <UserFormModal
            key={modal.data?.id ?? 'new'}
            initialData={modal.data}
            isSelf={modal.data?.id === currentUser?.id}
            onClose={() => setModal({ open: false, data: null })}
            onSubmit={handleSave}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
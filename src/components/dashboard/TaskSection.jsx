import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  X,
  Loader2,
  ListTodo,
} from 'lucide-react';
import { ModalShell } from '../ui/MotionPrimitives';

const STATUS_META = {
  todo: {
    label: 'To Do',
    badge: 'bg-slate-500/15 text-slate-300 border-slate-400/20',
    next: 'in_progress',
  },
  in_progress: {
    label: 'In Progress',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
    next: 'done',
  },
  done: {
    label: 'Selesai',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
    next: 'todo',
  },
};

const EMPTY_FORM = { title: '', description: '', status: 'todo', due_date: '' };

function isOverdue(dueDate, status) {
  if (!dueDate || status === 'done') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dueDate}T00:00:00`);
  return target < today;
}

export default function TaskSection({ tasks, loading, error, onAdd, onUpdate, onDelete }) {
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const filteredTasks =
    filter === 'all' ? tasks : tasks.filter((task) => task.status === filter);

  const openCreateModal = () => {
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      due_date: task.due_date || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Judul task wajib diisi.');
      return;
    }

    setSaving(true);
    setFormError('');

    const res = editingTask
      ? await onUpdate(editingTask.id, form)
      : await onAdd(form);

    setSaving(false);

    if (res?.error) {
      setFormError(res.error.message);
      return;
    }

    setModalOpen(false);
  };

  const handleCycleStatus = async (task) => {
    const nextStatus = STATUS_META[task.status]?.next ?? 'todo';
    await onUpdate(task.id, { status: nextStatus });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus task ini?')) return;
    await onDelete(id);
  };

  const filterTabs = [
    { key: 'all', label: `Semua (${tasks.length})` },
    { key: 'todo', label: 'To Do' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'done', label: 'Selesai' },
  ];

  return (
    <section className="glass-card p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-50 tracking-tight">
            To-Do List Belajar
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Klik ikon status di kiri untuk memperbarui progres secara instan
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="btn-primary">
          <Plus className="w-4 h-4" />
          Tambah Task
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-5">
        {filterTabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-all ${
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

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Daftar Task */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-sky-400" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-white/[0.1] rounded-xl bg-white/[0.01]">
          <ListTodo className="w-8 h-8 text-slate-600 mx-auto mb-2.5" />
          <p className="text-sm font-medium text-slate-300">Belum ada task pada kategori ini</p>
          <p className="text-xs text-slate-500 mt-1">
            Tambahkan target belajarmu agar progres lebih terarah.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          <AnimatePresence initial={false}>
            {filteredTasks.map((task) => {
              const meta = STATUS_META[task.status] ?? STATUS_META.todo;
              const overdue = isOverdue(task.due_date, task.status);

              return (
                <motion.li
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.22 }}
                  className="p-3.5 sm:p-4 rounded-xl bg-white/[0.025] hover:bg-white/[0.05] border border-white/[0.06] hover:border-sky-400/25 flex items-start justify-between gap-3 transition-colors group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleCycleStatus(task)}
                      title="Ubah status"
                      className="mt-0.5 text-slate-500 hover:text-sky-400 active:scale-90 cursor-pointer transition shrink-0"
                    >
                      {task.status === 'done' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : task.status === 'in_progress' ? (
                        <Clock className="w-5 h-5 text-amber-400" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium transition-colors ${
                          task.status === 'done'
                            ? 'line-through text-slate-500'
                            : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                          {task.description}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span
                          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                        {task.due_date && (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full ${
                              overdue
                                ? 'bg-rose-500/15 text-rose-300 border border-rose-500/25'
                                : 'text-slate-400'
                            }`}
                          >
                            <Calendar className="w-3 h-3" />
                            {task.due_date}
                            {overdue && ' (Terlewat)'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      className="p-2 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-white/[0.06] cursor-pointer transition"
                      title="Edit task"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(task.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition"
                      title="Hapus task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      {/* Modal Tambah / Edit Task */}
      <AnimatePresence>
        {modalOpen && (
          <ModalShell onClose={() => setModalOpen(false)} maxWidth="max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-slate-50">
                  {editingTask ? 'Edit Task' : 'Tambah Task Baru'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Judul</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Contoh: Selesaikan modul Grammar Bab 1"
                    className="input-dark"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Deskripsi (opsional)
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Catatan tambahan..."
                    className="input-dark resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="input-dark"
                    >
                      <option value="todo" className="bg-[#0B1324] text-slate-100">
                        To Do
                      </option>
                      <option value="in_progress" className="bg-[#0B1324] text-slate-100">
                        In Progress
                      </option>
                      <option value="done" className="bg-[#0B1324] text-slate-100">
                        Selesai
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Tenggat Waktu
                    </label>
                    <input
                      type="date"
                      value={form.due_date}
                      onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                      className="input-dark"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.07]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn-secondary"
                  >
                    Batal
                  </button>
                  <button type="submit" disabled={saving} className="btn-primary">
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    {saving ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </ModalShell>
        )}
      </AnimatePresence>
    </section>
  );
}
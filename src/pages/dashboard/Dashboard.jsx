import {
  CheckSquare,
  FileText,
  ClipboardCheck,
  Award,
  Users,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import StatCard from '../../components/dashboard/StatCard';
import TaskSection from '../../components/dashboard/TaskSection';

export default function Dashboard() {
  const { user, profile, isAdmin } = useAuth();
  const { tasks, loading: tasksLoading, addTask, updateTask, deleteTask } = useTasks(user?.id);
  const { stats, loading: statsLoading } = useDashboardStats(user?.id, isAdmin);

  const todoCount = tasks.filter((t) => t.status === 'todo').length;
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const completionRate = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  const taskChartData = [
    { name: 'To Do', jumlah: todoCount },
    { name: 'In Progress', jumlah: inProgressCount },
    { name: 'Selesai', jumlah: doneCount },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Halo, {profile?.full_name || 'Pembelajar'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isAdmin
            ? 'Ringkasan performa platform Excelish LMS dan daftar tugas pribadimu.'
            : 'Pantau progres belajar, skor latihan soal, dan kelola to-do list harianmu.'}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isAdmin ? (
          <>
            <StatCard
              title="Total Pengguna"
              value={statsLoading ? '…' : stats.totalUsers}
              subtitle="Akun terdaftar"
              icon={Users}
              accent="blue"
            />
            <StatCard
              title="Total Modul"
              value={statsLoading ? '…' : stats.totalModules}
              subtitle="Materi tersedia"
              icon={FileText}
              accent="emerald"
            />
            <StatCard
              title="Paket Soal"
              value={statsLoading ? '…' : stats.totalQuizzes}
              subtitle={`${stats.totalAttempts} kali dikerjakan`}
              icon={ClipboardCheck}
              accent="amber"
            />
            <StatCard
              title="Rata-Rata Skor"
              value={statsLoading ? '…' : `${stats.avgScore}%`}
              subtitle="Dari 50 pengerjaan terakhir"
              icon={Award}
              accent="violet"
            />
          </>
        ) : (
          <>
            <StatCard
              title="Progres Task"
              value={`${completionRate}%`}
              subtitle={`${doneCount} dari ${tasks.length} selesai`}
              icon={CheckSquare}
              accent="emerald"
            />
            <StatCard
              title="Rata-Rata Skor"
              value={statsLoading ? '…' : `${stats.avgScore}%`}
              subtitle={`${stats.totalAttempts} kuis dikerjakan`}
              icon={Award}
              accent="violet"
            />
            <StatCard
              title="Modul Tersedia"
              value={statsLoading ? '…' : stats.totalModules}
              subtitle="Siap dipelajari"
              icon={FileText}
              accent="blue"
            />
            <StatCard
              title="Latihan Soal"
              value={statsLoading ? '…' : stats.totalQuizzes}
              subtitle="Paket kuis aktif"
              icon={ClipboardCheck}
              accent="amber"
            />
          </>
        )}
      </div>

      {/* Grafik Analitik */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            Distribusi Status Task
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Perbandingan task yang belum, sedang, dan sudah selesai
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="jumlah" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            {isAdmin ? 'Rata-Rata Skor per Kuis' : 'Riwayat Skor Latihan Soal'}
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            {isAdmin
              ? 'Performa rata-rata siswa pada tiap paket soal'
              : 'Nilai dari latihan soal terakhir yang kamu selesaikan'}
          </p>
          {stats.scoreChart.length === 0 ? (
            <div className="h-56 flex items-center justify-center border border-dashed border-slate-200 rounded-lg">
              <p className="text-sm text-slate-500">Belum ada data pengerjaan kuis.</p>
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.scoreChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="skor" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Widget CRUD To-Do List */}
      <TaskSection
        tasks={tasks}
        loading={tasksLoading}
        onAdd={addTask}
        onUpdate={updateTask}
        onDelete={deleteTask}
      />
    </div>
  );
}
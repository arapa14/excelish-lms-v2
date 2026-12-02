import { Link } from 'react-router-dom';
import {
  CheckSquare,
  FileText,
  ClipboardCheck,
  Award,
  Users,
  Sparkles,
  ArrowUpRight,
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
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '../../components/ui/MotionPrimitives';

function DarkChartTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="px-3.5 py-2.5 rounded-xl bg-[#0B1324]/95 backdrop-blur-xl border border-sky-400/25 shadow-xl">
      <p className="text-xs font-medium text-slate-300 mb-1">{label}</p>
      <p className="text-sm font-bold text-sky-300 tabular-nums">
        {payload[0].value}
        {suffix}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { user, profile, isAdmin } = useAuth();
  const {
    tasks,
    loading: tasksLoading,
    error: tasksError,
    addTask,
    updateTask,
    deleteTask,
  } = useTasks(user?.id);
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
    <PageTransition className="space-y-6">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-400/20 text-[11px] font-medium text-sky-300 mb-3">
            <Sparkles className="w-3 h-3" />
            {isAdmin ? 'Admin Analytics Console' : 'Personal Learning Hub'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gradient tracking-tight">
            Halo, {profile?.full_name || 'Pembelajar'}
          </h1>
          <p className="text-sm text-slate-400 mt-1.5 max-w-2xl">
            {isAdmin
              ? 'Pantau metrik platform Excelish LMS, performa latihan siswa, dan kelola daftar tugas pribadimu.'
              : 'Pantau progres belajarmu, evaluasi skor latihan soal, dan kelola target harian dalam satu tempat.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/modules" className="btn-secondary">
            Buka Modul
            <ArrowUpRight className="w-4 h-4 text-sky-400" />
          </Link>
          <Link to="/quizzes" className="btn-primary">
            Mulai Latihan
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isAdmin ? (
          <>
            <StaggerItem>
              <StatCard
                title="Total Pengguna"
                value={statsLoading ? '…' : stats.totalUsers}
                subtitle="Akun terdaftar"
                icon={Users}
                accent="sky"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Total Modul"
                value={statsLoading ? '…' : stats.totalModules}
                subtitle="Materi PDF aktif"
                icon={FileText}
                accent="emerald"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Paket Soal"
                value={statsLoading ? '…' : stats.totalQuizzes}
                subtitle={`${stats.totalAttempts} kali dikerjakan`}
                icon={ClipboardCheck}
                accent="amber"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Rata-Rata Skor"
                value={statsLoading ? '…' : `${stats.avgScore}%`}
                subtitle="Dari 50 pengerjaan terakhir"
                icon={Award}
                accent="violet"
              />
            </StaggerItem>
          </>
        ) : (
          <>
            <StaggerItem>
              <StatCard
                title="Progres Task"
                value={`${completionRate}%`}
                subtitle={`${doneCount} dari ${tasks.length} selesai`}
                icon={CheckSquare}
                accent="emerald"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Rata-Rata Skor"
                value={statsLoading ? '…' : `${stats.avgScore}%`}
                subtitle={`${stats.totalAttempts} kuis dikerjakan`}
                icon={Award}
                accent="violet"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Modul Tersedia"
                value={statsLoading ? '…' : stats.totalModules}
                subtitle="Siap dipelajari"
                icon={FileText}
                accent="sky"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Latihan Soal"
                value={statsLoading ? '…' : stats.totalQuizzes}
                subtitle="Paket kuis aktif"
                icon={ClipboardCheck}
                accent="amber"
              />
            </StaggerItem>
          </>
        )}
      </StaggerContainer>

      {/* Grafik Analitik */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Distribusi Status Task */}
        <div className="glass-card p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-bold text-slate-50 tracking-tight">
              Distribusi Status Task
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Perbandingan tugas yang belum, sedang, dan sudah diselesaikan
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskChartData} barSize={42}>
                <defs>
                  <linearGradient id="taskBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#0891b2" stopOpacity={0.65} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148, 163, 184, 0.08)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(56, 189, 248, 0.06)' }}
                  content={<DarkChartTooltip suffix=" task" />}
                />
                <Bar dataKey="jumlah" fill="url(#taskBarGrad)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Skor Latihan Soal */}
        <div className="glass-card p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-bold text-slate-50 tracking-tight">
              {isAdmin ? 'Rata-Rata Skor per Kuis' : 'Riwayat Skor Latihan Soal'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isAdmin
                ? 'Performa rata-rata siswa pada tiap paket latihan soal'
                : 'Nilai dari latihan soal terakhir yang kamu selesaikan'}
            </p>
          </div>

          {stats.scoreChart.length === 0 ? (
            <div className="h-60 flex flex-col items-center justify-center border border-dashed border-white/[0.1] rounded-xl bg-white/[0.01] text-center px-4">
              <Award className="w-8 h-8 text-slate-600 mb-2" />
              <p className="text-sm font-medium text-slate-300">Belum ada data pengerjaan kuis</p>
              <p className="text-xs text-slate-500 mt-1">
                Selesaikan minimal satu latihan soal untuk melihat grafik skor di sini.
              </p>
            </div>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.scoreChart} barSize={42}>
                  <defs>
                    <linearGradient id="scoreBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity={0.65} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148, 163, 184, 0.08)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    width={32}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(56, 189, 248, 0.06)' }}
                    content={<DarkChartTooltip suffix="%" />}
                  />
                  <Bar dataKey="skor" fill="url(#scoreBarGrad)" radius={[8, 8, 0, 0]} />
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
        error={tasksError}
        onAdd={addTask}
        onUpdate={updateTask}
        onDelete={deleteTask}
      />
    </PageTransition>
  );
}
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  LayoutDashboard,
  FileText,
  ClipboardCheck,
  Users,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function MainLayout() {
  const { profile, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/modules', label: 'Modul', icon: FileText },
    { to: '/quizzes', label: 'Latihan Soal', icon: ClipboardCheck },
    ...(isAdmin ? [{ to: '/admin/users', label: 'Manajemen User', icon: Users }] : []),
  ];

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 relative">
      {/* Ambient Background Glow (Fixed agar konsisten saat scroll) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/3 w-[520px] h-[520px] rounded-full bg-blue-600/15 blur-[130px]" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      {/* Overlay Mobile */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Fixed Sidebar */}
      <aside
        data-lenis-prevent
        className={`fixed inset-y-0 left-0 z-40 w-64 h-screen bg-[#070E1D]/90 backdrop-blur-2xl border-r border-white/[0.08] flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-white/[0.07] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)]">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-50 tracking-tight block leading-none">
                Excelish
              </span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-sky-400/90">
                LMS Platform
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-3.5 space-y-1.5">
          <p className="px-3 pt-1 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Menu Utama
          </p>

          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600/25 via-sky-500/15 to-cyan-500/10 border border-sky-400/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
                    />
                  )}
                  <Icon
                    className={`w-4 h-4 relative z-10 transition-colors ${
                      isActive ? 'text-sky-400' : 'text-slate-500'
                    }`}
                  />
                  <span className="relative z-10">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Footer */}
        <div className="p-3.5 border-t border-white/[0.07] shrink-0 space-y-2.5">
          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600/80 to-cyan-500/80 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {getInitials(profile?.full_name || profile?.email)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-slate-100 truncate">
                  {profile?.full_name || 'Pengguna'}
                </p>
                <span
                  className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0 ${
                    isAdmin
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-400/25'
                      : 'bg-sky-500/15 text-sky-300 border border-sky-400/25'
                  }`}
                >
                  {profile?.role || 'user'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate mt-0.5">{profile?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-500/[0.06] hover:bg-rose-500/[0.14] border border-rose-500/15 cursor-pointer transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar dari Akun
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper (tergeser 256px di desktop karena sidebar fixed) */}
      <div className="relative z-10 min-h-screen flex flex-col lg:pl-64">
        {/* Sticky Mobile Header */}
        <header className="sticky top-0 z-20 h-16 bg-[#070E1D]/80 backdrop-blur-xl border-b border-white/[0.08] px-4 flex items-center justify-between lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              aria-label="Buka navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-white">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-50 tracking-tight">Excelish LMS</span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-sky-500/10 text-sky-300 border border-sky-400/20">
            <Sparkles className="w-3 h-3" />
            {profile?.role || 'user'}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
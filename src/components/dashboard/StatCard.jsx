export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'sky' }) {
  const accentStyles = {
    sky: {
      icon: 'bg-sky-500/15 text-sky-400 border-sky-400/25',
      glow: 'bg-sky-500/20',
      value: 'text-sky-200',
    },
    emerald: {
      icon: 'bg-emerald-500/15 text-emerald-400 border-emerald-400/25',
      glow: 'bg-emerald-500/20',
      value: 'text-emerald-200',
    },
    amber: {
      icon: 'bg-amber-500/15 text-amber-400 border-amber-400/25',
      glow: 'bg-amber-500/20',
      value: 'text-amber-200',
    },
    violet: {
      icon: 'bg-violet-500/15 text-violet-400 border-violet-400/25',
      glow: 'bg-violet-500/20',
      value: 'text-violet-200',
    },
  };

  const style = accentStyles[accent] ?? accentStyles.sky;

  return (
    <div className="glass-card glass-card-hover p-5 relative overflow-hidden group">
      {/* Subtle Corner Glow */}
      <div
        className={`pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-40 group-hover:opacity-75 transition-opacity duration-300 ${style.glow}`}
      />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <p className={`text-3xl font-bold tracking-tight tabular-nums mt-2 ${style.value}`}>
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1.5 truncate">{subtitle}</p>
          )}
        </div>

        <div className={`p-2.5 rounded-xl border shrink-0 ${style.icon}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
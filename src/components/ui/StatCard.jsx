export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'sky',
  trend,
  tooltip,
  onClick,
}) {
  const accents = {
    sky: {
      iconBg: 'bg-sky-500/15 border-sky-400/25 text-sky-300',
      glow: 'hover:border-sky-400/40',
    },
    rose: {
      iconBg: 'bg-rose-500/15 border-rose-400/25 text-rose-300',
      glow: 'hover:border-rose-400/40',
    },
    amber: {
      iconBg: 'bg-amber-500/15 border-amber-400/25 text-amber-300',
      glow: 'hover:border-amber-400/40',
    },
    emerald: {
      iconBg: 'bg-emerald-500/15 border-emerald-400/25 text-emerald-300',
      glow: 'hover:border-emerald-400/40',
    },
  };

  const palette = accents[accent] || accents.sky;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      title={tooltip}
      className={`group relative w-full rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 text-left transition-all duration-200 ${palette.glow} hover:bg-[#0d1a34] hover:shadow-lg hover:shadow-slate-950/40 ${
        onClick ? 'focus:outline-none focus:ring-2 focus:ring-sky-400/60' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${palette.iconBg} transition-transform duration-200 group-hover:scale-105`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">{subtext}</span>
        {trend && (
          <span className="rounded-md bg-slate-800/80 px-2 py-0.5 font-medium text-sky-300">
            {trend}
          </span>
        )}
      </div>
    </Wrapper>
  );
}

export function Badge({ children, variant = 'neutral', className = '', dot = false }) {
  const variants = {
    neutral: 'bg-slate-800/80 text-slate-300 border-slate-700/80',
    info: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    demo: 'bg-cyan-500/12 text-cyan-300 border-cyan-400/35',
    low: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    moderate: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    high: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    purple: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  };

  const dotColors = {
    neutral: 'bg-slate-400',
    info: 'bg-sky-400',
    demo: 'bg-cyan-400',
    low: 'bg-emerald-400',
    moderate: 'bg-amber-400',
    high: 'bg-rose-400',
    purple: 'bg-violet-400',
  };

  const style = variants[variant] || variants.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${style} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${dotColors[variant] || dotColors.neutral}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

export function congestionVariant(level) {
  const lower = String(level || '').toLowerCase();
  if (lower.includes('low')) return 'low';
  if (lower.includes('high')) return 'high';
  return 'moderate';
}

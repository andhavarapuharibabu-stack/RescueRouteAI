import { Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function DemoBanner() {
  const { navigateTo } = useApp();

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-500/25 bg-sky-500/[0.07] px-3.5 py-2 text-xs text-slate-300">
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-sky-200">SIMULATED DEMO DATA:</strong>{' '}
          Phase 1 frontend prototype using sample Hyderabad routes and traffic patterns — no live traffic, backend, or real AI dispatch.
        </span>
      </div>
      <button
        type="button"
        onClick={() => navigateTo('about')}
        className="shrink-0 font-semibold text-sky-300 underline-offset-4 hover:text-sky-200 hover:underline"
      >
        Read limitations
      </button>
    </div>
  );
}

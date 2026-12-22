import { Menu, Radio, Route } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';

const PAGE_META = {
  dashboard: {
    title: 'Command Dashboard',
    subtitle: 'Smart-city emergency & transit routing overview — Hyderabad',
  },
  'live-map': {
    title: 'Live Demo Map',
    subtitle: 'Interactive OpenStreetMap view with simulated vehicle movement',
  },
  'route-planner': {
    title: 'Route Planner',
    subtitle: 'Compare three simulated corridor options across Hyderabad',
  },
  analytics: {
    title: 'Traffic Analytics',
    subtitle: 'Interactive simulated congestion, fleet, and route benchmarks',
  },
  about: {
    title: 'About Project',
    subtitle: 'Architecture, objectives, demo methodology & Phase 1 limitations',
  },
};

export function TopBar() {
  const { activePage, setMobileMenuOpen, navigateTo } = useApp();
  const meta = PAGE_META[activePage] || PAGE_META.dashboard;

  return (
    <header className="sticky top-0 z-[900] flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#060e21]/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-sky-400/50 hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-bold tracking-tight text-white sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-400 sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <Badge variant="demo" dot className="hidden sm:inline-flex">
          <Radio className="h-3 w-3 animate-pulse" aria-hidden="true" />
          SIMULATED DEMO DATA
        </Badge>
        <Badge variant="demo" dot className="sm:hidden">
          DEMO DATA
        </Badge>

        {activePage !== 'route-planner' && (
          <button
            type="button"
            onClick={() => navigateTo('route-planner')}
            className="hidden items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-sm shadow-sky-500/25 transition-all hover:bg-sky-400 sm:inline-flex"
          >
            <Route className="h-3.5 w-3.5" />
            Plan Route
          </button>
        )}
      </div>
    </header>
  );
}

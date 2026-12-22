import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Info,
  LayoutDashboard,
  Map,
  Navigation,
  Route,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, hint: 'Overview & KPIs' },
  { id: 'live-map', label: 'Live Map', icon: Map, hint: 'Hyderabad demo map' },
  { id: 'route-planner', label: 'Route Planner', icon: Route, hint: 'Compare 3 corridors' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, hint: 'Simulated trends' },
  { id: 'about', label: 'About Project', icon: Info, hint: 'Scope & limitations' },
];

export function Sidebar() {
  const {
    activePage,
    navigateTo,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
  } = useApp();

  const renderContent = (isMobile = false) => {
    const collapsed = !isMobile && sidebarCollapsed;

    return (
      <div className="flex h-full flex-col">
        {/* Brand */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-slate-800/80 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="flex items-center gap-3 focus:outline-none"
            title="RescueRoute AI Dashboard"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-slate-950 shadow-lg shadow-sky-500/25">
              <Navigation className="h-5 w-5 fill-current" aria-hidden="true" />
            </div>
            {!collapsed && (
              <div className="text-left leading-tight">
                <p className="text-sm font-extrabold tracking-tight text-white">
                  Rescue<span className="text-sky-400">Route</span> AI
                </p>
                <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
                  Hyderabad Demo
                </p>
              </div>
            )}
          </button>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Primary navigation">
          {!collapsed && (
            <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Command Modules
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-sky-400/50 ${
                  active
                    ? 'border border-sky-400/35 bg-gradient-to-r from-sky-500/20 to-blue-600/10 text-white shadow-sm shadow-sky-950/50'
                    : 'border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                } ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    active ? 'text-sky-300' : 'text-slate-400 group-hover:text-sky-300'
                  }`}
                  aria-hidden="true"
                />
                {!collapsed && (
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate leading-snug">{item.label}</p>
                    <p
                      className={`truncate text-[10px] ${
                        active ? 'text-sky-300/80' : 'text-slate-500'
                      }`}
                    >
                      {item.hint}
                    </p>
                  </div>
                )}
                {!collapsed && active && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Demo Status + Collapse */}
        <div className="shrink-0 space-y-3 border-t border-slate-800/80 p-3">
          {!collapsed && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                Phase 1 Prototype
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-amber-100/75">
                All traffic, routes &amp; vehicles are simulated demo data. Not for real dispatch.
              </p>
            </div>
          )}

          {!isMobile && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-sky-500/40 hover:bg-slate-800 hover:text-white"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-slate-800/80 bg-[#060d1f]/95 backdrop-blur-md transition-[width] duration-200 lg:block ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile overlay drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[1500] flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[272px] max-w-[85vw] border-r border-slate-700/70 bg-[#060d1f] shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ToastContainer } from './components/ui/Toast';
import { Dashboard } from './pages/Dashboard';
import { LiveMap } from './pages/LiveMap';
import { RoutePlanner } from './pages/RoutePlanner';
import { Analytics } from './pages/Analytics';
import { AboutProject } from './pages/AboutProject';

function AppShell() {
  const { activePage } = useApp();

  const renderPage = () => {
    switch (activePage) {
      case 'live-map':
        return <LiveMap />;
      case 'route-planner':
        return <RoutePlanner />;
      case 'analytics':
        return <Analytics />;
      case 'about':
        return <AboutProject />;
      case 'dashboard':
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-[#050b18] bg-grid-pattern text-slate-100">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6">
          {renderPage()}
        </main>
        <footer className="border-t border-slate-800/70 px-4 py-3 text-center text-[11px] text-slate-500 sm:px-6">
          RescueRoute AI • Phase 1 Frontend Prototype • All routes, traffic, vehicles &amp; analytics are{' '}
          <span className="font-semibold text-slate-400">SIMULATED DEMO DATA</span> • Not an official emergency dispatch system.
        </footer>
      </div>
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

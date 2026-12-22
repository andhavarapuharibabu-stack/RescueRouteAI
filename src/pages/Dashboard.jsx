import { useMemo, useState } from 'react';
import {
  Activity,
  Ambulance,
  ArrowRight,
  BarChart3,
  Bus,
  Clock,
  Flame,
  Gauge,
  Map,
  Route,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { DemoBanner } from '../components/layout/DemoBanner';
import { StatCard } from '../components/ui/StatCard';
import { Badge, congestionVariant } from '../components/ui/Badge';
import { DASHBOARD_MINI_TREND } from '../data/analytics';
import { VEHICLE_TYPE_MAP } from '../data/vehicles';
import { getLocationById } from '../data/locations';

const VEHICLE_ICON_COMPONENTS = {
  ambulance: Ambulance,
  'fire-engine': Flame,
  'public-transport': Bus,
};

function CongestionTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-sky-400/30 bg-[#081226]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-mono font-semibold text-sky-300">{label} (Simulated)</p>
      <p className="mt-1 text-slate-200">
        Congestion Index: <strong className="text-white">{item.overall}%</strong>
      </p>
      <p className="text-slate-400">
        Avg. Est. Response: <span className="text-emerald-300">{item.responseMin} min</span>
      </p>
    </div>
  );
}

export function Dashboard() {
  const { navigateTo, vehicles, focusVehicleOnMap, activityLog, plannedRoutes } = useApp();
  const [activityFilter, setActivityFilter] = useState('All');

  const emergencyCount = useMemo(
    () => vehicles.filter((v) => v.type !== 'public-transport').length,
    [vehicles]
  );

  const avgResponse = useMemo(() => {
    const emergency = vehicles.filter((v) => v.type !== 'public-transport');
    if (!emergency.length) return 0;
    const sum = emergency.reduce((acc, v) => acc + v.etaMin, 0);
    return (sum / emergency.length).toFixed(1);
  }, [vehicles]);

  const filteredActivity = useMemo(() => {
    if (activityFilter === 'All') return activityLog;
    return activityLog.filter((item) => item.status === activityFilter);
  }, [activityLog, activityFilter]);

  return (
    <div className="space-y-6 animate-page-in">
      <DemoBanner />

      {/* Welcome Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-sky-500/25 bg-gradient-to-br from-[#0c1b3a] via-[#09152d] to-[#061022] p-6 sm:p-7">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-sky-500/12 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-12 h-48 w-48 rounded-full bg-blue-600/12 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="demo" dot>
                Prototype Ready • Hyderabad
              </Badge>
              <Badge variant="info">
                <Sparkles className="h-3 w-3" />
                Phase 1 Frontend Showcase
              </Badge>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Welcome to <span className="text-sky-400">RescueRoute AI</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              An interactive smart-city decision-support prototype demonstrating emergency and public vehicle route planning, alternative corridor comparison, and simulated traffic congestion across Hyderabad, Telangana.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigateTo('route-planner')}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/20 transition-all hover:bg-sky-400"
            >
              <Route className="h-4 w-4" />
              Open Route Planner
            </button>
            <button
              type="button"
              onClick={() => navigateTo('live-map')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600/80 bg-slate-900/70 px-4 py-2.5 text-sm font-semibold text-slate-100 transition-all hover:border-sky-400/50 hover:bg-slate-800"
            >
              <Map className="h-4 w-4 text-sky-400" />
              Explore Live Map
            </button>
          </div>
        </div>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key demo metrics">
        <StatCard
          label="Active Emergency Demo"
          value={emergencyCount}
          subtext="Ambulances & fire units (sim.)"
          trend="+1 bus loop"
          icon={Ambulance}
          accent="rose"
          tooltip="Click to view simulated vehicles on the Live Map"
          onClick={() => navigateTo('live-map')}
        />
        <StatCard
          label="Routes Monitored"
          value={plannedRoutes.length + 12}
          subtext="Curated & dynamic corridors"
          trend="3 alts / pair"
          icon={Route}
          accent="sky"
          tooltip="Open Route Planner to compare 3 corridors"
          onClick={() => navigateTo('route-planner')}
        />
        <StatCard
          label="Avg. Est. Response"
          value={`${avgResponse} min`}
          subtext="Simulated emergency unit ETA"
          trend="Demo calc"
          icon={Clock}
          accent="emerald"
          tooltip="View route ETA comparisons in Analytics"
          onClick={() => navigateTo('analytics')}
        />
        <StatCard
          label="Simulated Congestion"
          value="62%"
          subtext="Citywide moderate demo load"
          trend="Peak: 84%"
          icon={Gauge}
          accent="amber"
          tooltip="Explore hourly simulated traffic trends"
          onClick={() => navigateTo('analytics')}
        />
      </section>

      {/* Main Analytics + Active Units Grid */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Simulated Congestion Overview Chart */}
        <div className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">
                Simulated Congestion Overview
              </h3>
              <p className="text-xs text-slate-400">
                Sample intraday congestion index across Hyderabad corridors (demo data)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('analytics')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700/70 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-sky-300 transition-colors hover:border-sky-400/50 hover:text-sky-200"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Full Analytics
            </button>
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DASHBOARD_MINI_TREND} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashCongestionGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="time"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<CongestionTooltip />} />
                <Area
                  type="monotone"
                  dataKey="overall"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fill="url(#dashCongestionGrad)"
                  activeDot={{ r: 5, fill: '#38bdf8', stroke: '#060d1f', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active Demo Vehicles */}
        <div className="flex flex-col rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Active Demo Vehicles</h3>
              <p className="text-xs text-slate-400">
                Select any unit to focus it on the Live Map
              </p>
            </div>
            <Badge variant="demo">{vehicles.length} Units</Badge>
          </div>

          <div className="space-y-2.5 overflow-y-auto pr-1">
            {vehicles.map((vehicle) => {
              const vt = VEHICLE_TYPE_MAP[vehicle.type];
              const Icon = VEHICLE_ICON_COMPONENTS[vehicle.type] || Ambulance;
              const origin = getLocationById(vehicle.originId);
              const destination = getLocationById(vehicle.destinationId);

              return (
                <button
                  key={vehicle.id}
                  type="button"
                  onClick={() => focusVehicleOnMap(vehicle.id)}
                  className="group flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#071022]/85 p-3 text-left transition-all hover:border-sky-400/45 hover:bg-[#0d1a34]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${vt?.bgClass}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white">
                          {vehicle.id}
                        </span>
                        <span className="truncate text-[11px] text-slate-400">
                          {vt?.label}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-slate-400">
                        {origin?.name} → {destination?.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-right">
                      <p className="font-mono text-xs font-semibold text-sky-300">
                        ~{vehicle.etaMin}m
                      </p>
                      <p className="text-[10px] text-slate-500">{vehicle.status}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-300" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Route Activity */}
      <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Recent Route Activity</h3>
              <p className="text-xs text-slate-400">
                Simulated log including corridors you generate in Route Planner
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter route activity">
            {['All', 'Active', 'Monitored', 'Completed'].map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activityFilter === tab}
                onClick={() => setActivityFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activityFilter === tab
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-900/70 text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="pb-2.5 pr-4 font-semibold">Activity</th>
                <th className="pb-2.5 pr-4 font-semibold">Corridor</th>
                <th className="pb-2.5 pr-4 font-semibold">Est. ETA</th>
                <th className="pb-2.5 pr-4 font-semibold">Congestion</th>
                <th className="pb-2.5 pr-4 font-semibold">Status</th>
                <th className="pb-2.5 text-right font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredActivity.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No simulated activity items match the &ldquo;{activityFilter}&rdquo; filter.
                  </td>
                </tr>
              ) : (
                filteredActivity.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-800/35"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-100">{item.title}</p>
                      <p className="font-mono text-[10px] text-slate-500">
                        {item.vehicleId}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{item.route}</td>
                    <td className="py-3 pr-4 font-mono font-semibold text-sky-300">
                      {item.eta}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={congestionVariant(item.congestion)}>
                        {item.congestion}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge
                        variant={
                          item.status === 'Active'
                            ? 'info'
                            : item.status === 'Completed'
                            ? 'low'
                            : 'neutral'
                        }
                        dot
                      >
                        {item.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right text-slate-400">
                      {item.timestamp}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Clock, Filter, Gauge, Route, Truck } from 'lucide-react';
import { DemoBanner } from '../components/layout/DemoBanner';
import { StatCard } from '../components/ui/StatCard';
import { Badge } from '../components/ui/Badge';
import {
  CORRIDOR_CONGESTION,
  HOURLY_CONGESTION_ALL,
  ROUTE_COMPARISON_DATA,
  VEHICLE_DISTRIBUTION,
} from '../data/analytics';

function CustomDarkTooltip({ active, payload, label, unit = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-sky-400/30 bg-[#081226]/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md">
      {label && <p className="mb-1.5 font-mono font-semibold text-sky-300">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || entry.payload?.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-white">
              {entry.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-1.5 border-t border-slate-800 pt-1 text-[10px] text-amber-300/80">
        Simulated demo data
      </p>
    </div>
  );
}

export function Analytics() {
  const [timeWindow, setTimeWindow] = useState('full');
  const [zoneKey, setZoneKey] = useState('overall');

  const zoneLabelMap = {
    overall: 'Citywide Avg',
    central: 'Central (Hussain Sagar / Charminar)',
    west: 'West IT (HITEC / Gachibowli)',
    southEast: 'South-East (LB Nagar / Uppal)',
  };

  const trendData = useMemo(() => {
    if (timeWindow === 'morning') {
      return HOURLY_CONGESTION_ALL.filter((d) =>
        ['06:00', '08:00', '10:00', '12:00'].includes(d.time)
      );
    }
    if (timeWindow === 'evening') {
      return HOURLY_CONGESTION_ALL.filter((d) =>
        ['14:00', '16:00', '18:00', '20:00', '22:00'].includes(d.time)
      );
    }
    return HOURLY_CONGESTION_ALL;
  }, [timeWindow]);

  const peakScore = useMemo(() => {
    return Math.max(...trendData.map((d) => d[zoneKey] || 0));
  }, [trendData, zoneKey]);

  const avgScore = useMemo(() => {
    const sum = trendData.reduce((acc, d) => acc + (d[zoneKey] || 0), 0);
    return Math.round(sum / (trendData.length || 1));
  }, [trendData, zoneKey]);

  const totalFleet = useMemo(
    () => VEHICLE_DISTRIBUTION.reduce((acc, item) => acc + item.value, 0),
    []
  );

  return (
    <div className="space-y-6 animate-page-in">
      <DemoBanner />

      {/* Interactive Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <Filter className="h-4 w-4 text-sky-400" />
          Filter Simulated Trends:
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#060f20] p-1">
            {[
              { id: 'full', label: 'Full Day' },
              { id: 'morning', label: 'Morning' },
              { id: 'evening', label: 'Evening' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimeWindow(opt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  timeWindow === opt.id
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={zoneKey}
            onChange={(e) => setZoneKey(e.target.value)}
            aria-label="Select Hyderabad zone"
            className="rounded-xl border border-slate-700/80 bg-[#060f20] px-3 py-2 text-xs font-medium text-slate-200 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          >
            <option value="overall">Zone: Citywide Avg</option>
            <option value="central">Zone: Central Hyderabad</option>
            <option value="west">Zone: West IT Corridor</option>
            <option value="southEast">Zone: South-East Gateway</option>
          </select>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Window Avg Congestion"
          value={`${avgScore}%`}
          subtext={zoneLabelMap[zoneKey]}
          icon={Gauge}
          accent="sky"
        />
        <StatCard
          label="Simulated Peak Load"
          value={`${peakScore}%`}
          subtext="Highest sample interval"
          icon={BarChart3}
          accent="rose"
        />
        <StatCard
          label="Demo Fleet Size"
          value={totalFleet}
          subtext="Emergency & transit sample"
          icon={Truck}
          accent="amber"
        />
        <StatCard
          label="Corridors Benchmarked"
          value={ROUTE_COMPARISON_DATA.length}
          subtext="3 alternatives compared each"
          icon={Route}
          accent="emerald"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Time-based Simulated Traffic Trend */}
        <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">
                Time-Based Simulated Traffic Trend
              </h3>
              <p className="text-xs text-slate-400">
                {zoneLabelMap[zoneKey]} • Hover any point to inspect congestion &amp; ETA
              </p>
            </div>
            <Badge variant="demo">Simulated</Badge>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.42} />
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
                <Tooltip content={<CustomDarkTooltip unit="%" />} />
                <Area
                  type="monotone"
                  dataKey={zoneKey}
                  name="Congestion Index"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fill="url(#analyticsAreaGrad)"
                  activeDot={{ r: 5, fill: '#38bdf8', stroke: '#060d1f', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Vehicle Distribution Pie/Donut */}
        <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 xl:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Vehicle Distribution</h3>
              <p className="text-xs text-slate-400">Sample fleet breakdown</p>
            </div>
            <Badge variant="demo">Demo</Badge>
          </div>
          <div className="h-[225px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={VEHICLE_DISTRIBUTION}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={4}
                  stroke="#0a1428"
                  strokeWidth={2}
                >
                  {VEHICLE_DISTRIBUTION.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomDarkTooltip unit=" units" />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {VEHICLE_DISTRIBUTION.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-lg bg-[#060f20] px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 text-slate-200">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-white">
                  {item.value} <span className="text-slate-400">({item.share}%)</span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Route Comparison Grouped Bar */}
        <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">
                Route Comparison (Est. Duration in Minutes)
              </h3>
              <p className="text-xs text-slate-400">
                Primary vs Balanced Alt vs Low-Congestion Bypass (simulated ambulance profile)
              </p>
            </div>
            <Clock className="h-4 w-4 text-sky-400" />
          </div>
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ROUTE_COMPARISON_DATA}
                margin={{ top: 10, right: 12, left: -16, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="route"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                  tickLine={false}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={44}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="m"
                />
                <Tooltip content={<CustomDarkTooltip unit=" min" />} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#cbd5e1' }} />
                <Bar dataKey="primaryMin" name="Recommended" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="alternateMin" name="Balanced Alt" fill="#a78bfa" radius={[6, 6, 0, 0]} />
                <Bar dataKey="bypassMin" name="Low-Congestion" fill="#34d399" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Corridor Congestion Breakdown */}
        <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">
                Corridor Congestion Index
              </h3>
              <p className="text-xs text-slate-400">
                Sample severity ranking across key Hyderabad arteries
              </p>
            </div>
            <Badge variant="demo">Demo</Badge>
          </div>
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={CORRIDOR_CONGESTION}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="corridor"
                  width={132}
                  tick={{ fill: '#cbd5e1', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomDarkTooltip unit="/100" />} />
                <Bar dataKey="score" name="Congestion Score" radius={[0, 6, 6, 0]} barSize={18}>
                  {CORRIDOR_CONGESTION.map((entry) => (
                    <Cell
                      key={entry.corridor}
                      fill={
                        entry.level === 'High'
                          ? '#fb7185'
                          : entry.level === 'Low'
                          ? '#34d399'
                          : '#fbbf24'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}

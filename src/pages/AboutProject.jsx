import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  Layers,
  Map,
  Navigation,
  Route,
  ShieldAlert,
  Target,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';

const OBJECTIVES = [
  'Provide a clean, accessible smart-city interface for exploring emergency and public transport corridors across Hyderabad.',
  'Demonstrate multi-route comparison across distance, estimated duration, signal count, and simulated congestion.',
  'Visualize animated vehicle movement and landmark status on an interactive OpenStreetMap canvas.',
  'Offer clear, transparent traffic trend and fleet distribution analytics built exclusively with simulated demo datasets.',
];

const FEATURES = [
  {
    icon: Map,
    title: 'Interactive Hyderabad Map',
    desc: 'Leaflet + OpenStreetMap canvas featuring Hussain Sagar, Charminar, HITEC City, Gachibowli, Secunderabad, LB Nagar, and supporting junctions.',
  },
  {
    icon: Route,
    title: 'Alternative Route Planner',
    desc: 'Searchable origin/destination inputs, vehicle profiles (Ambulance, Fire Engine, Public Bus), validation, and 3 highlighted sample routes.',
  },
  {
    icon: BarChart3,
    title: 'Interactive Traffic Analytics',
    desc: 'Filterable Recharts dashboards showing hourly congestion trends, vehicle distribution, and corridor ETA benchmarks.',
  },
  {
    icon: Layers,
    title: 'Responsive Smart-City UI',
    desc: 'Dark navy & electric blue design system with collapsible desktop sidebar, mobile navigation drawer, and accessible controls.',
  },
];

const TECH_STACK = [
  { name: 'React.js + Vite', role: 'Component UI & fast build tooling' },
  { name: 'JavaScript (ES6+)', role: 'Clean modular client-side logic' },
  { name: 'Tailwind CSS v4', role: 'Responsive dark navy theme tokens' },
  { name: 'React Leaflet & Leaflet', role: 'Interactive mapping, polylines & markers' },
  { name: 'OpenStreetMap', role: 'Base geographic map tiles for Hyderabad' },
  { name: 'Recharts', role: 'Interactive area, bar & donut charts' },
  { name: 'Lucide React', role: 'Crisp, consistent UI iconography' },
];

const LIMITATIONS = [
  'Phase 1 frontend-only prototype — no backend API, database, or user authentication is connected.',
  'Does NOT provide live traffic conditions, GPS vehicle feeds, or official weather/roadblock data.',
  'Does NOT perform real AI/ML predictions — route ETAs and congestion indices are deterministic simulated calculations.',
  'Not an official emergency dispatch system and must never be used for real-world emergency response decisions.',
];

const FUTURE_SCOPE = [
  'Integrate a backend service with REST/WebSocket endpoints for real telemetry and persistent incident logs.',
  'Connect genuine routing engines (e.g., OSRM or GraphHopper) for road-snapped turn-by-turn geometry.',
  'Experiment with historical traffic datasets and transparent travel-time prediction models.',
  'Add role-based views for dispatchers, hospitals, and municipal traffic coordinators.',
];

export function AboutProject() {
  return (
    <div className="space-y-6 animate-page-in">
      {/* Intro Hero */}
      <section className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-[#0c1b3a] via-[#09152d] to-[#061022] p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="demo" dot>
            Phase 1 Frontend Prototype
          </Badge>
          <Badge variant="info">B.Tech Final-Year Portfolio Showcase</Badge>
        </div>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-slate-950 shadow-lg shadow-sky-500/25">
            <Navigation className="h-6 w-6 fill-current" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white">
              RescueRoute AI – Intelligent Emergency &amp; Public Vehicle Route Optimization System
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
              RescueRoute AI is a smart-city dashboard prototype created to illustrate how emergency response units (ambulances and fire engines) and public transport corridors can be monitored, compared, and visualized on an interactive geographic interface centered on Hyderabad, Telangana.
            </p>
          </div>
        </div>
      </section>

      {/* Objectives & Key Features */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 xl:col-span-5">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
              <Target className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-white">Project Objectives</h3>
          </div>
          <ul className="space-y-3">
            {OBJECTIVES.map((obj) => (
              <li key={obj} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 xl:col-span-7">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
              <Cpu className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-white">Implemented Features</h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-slate-800 bg-[#060f20] p-4"
                >
                  <Icon className="h-5 w-5 text-sky-400" />
                  <h4 className="mt-2.5 text-sm font-bold text-white">{feat.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Technology Stack */}
      <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
            <Code2 className="h-4 w-4" />
          </div>
          <h3 className="text-base font-bold text-white">Technologies Used</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TECH_STACK.map((tech) => (
            <div
              key={tech.name}
              className="rounded-xl border border-slate-800 bg-[#060f20] px-4 py-3"
            >
              <p className="text-sm font-bold text-sky-300">{tech.name}</p>
              <p className="mt-0.5 text-xs text-slate-400">{tech.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Simulated Demo Data Explanation + Limitations */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5">
          <div className="mb-3 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
              <Database className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-white">
              How Simulated Demo Data Works
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-300">
            All data modules live locally inside <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-sky-300">src/data/</code> and are intentionally separated from UI components:
          </p>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
            <li>
              <strong className="text-white">Locations:</strong> Approximate public coordinates for major Hyderabad landmarks (Hussain Sagar, Charminar, HITEC City, Gachibowli, Secunderabad, LB Nagar) and supporting junctions.
            </li>
            <li>
              <strong className="text-white">Sample Routes:</strong> Curated multi-waypoint corridors for popular pairs and smooth curved demonstration corridors for all other pairs, scaled with vehicle speed factors.
            </li>
            <li>
              <strong className="text-white">Vehicles &amp; Animation:</strong> Browser-side interpolation moves demo markers along polylines so users can preview motion without GPS hardware.
            </li>
            <li>
              <strong className="text-white">Analytics:</strong> Hand-crafted static intraday congestion curves and route comparison datasets clearly tagged as simulated.
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-amber-500/35 bg-amber-500/[0.07] p-5">
          <div className="mb-3 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-amber-200">
              Important Phase 1 Limitations
            </h3>
          </div>
          <ul className="space-y-2.5">
            {LIMITATIONS.map((lim) => (
              <li key={lim} className="flex items-start gap-2.5 text-sm leading-relaxed text-amber-100/90">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{lim}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Future Roadmap */}
      <section className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5">
        <h3 className="text-base font-bold text-white">Potential Phase 2 Roadmap</h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Planned technical extensions beyond this frontend prototype:
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {FUTURE_SCOPE.map((step, i) => (
            <div
              key={step}
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#060f20] p-3.5 text-xs leading-relaxed text-slate-300"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-500/15 font-mono font-bold text-sky-300">
                {i + 1}
              </span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

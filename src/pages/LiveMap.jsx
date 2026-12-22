import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Ambulance,
  Bus,
  Crosshair,
  Flame,
  Layers,
  MapPin,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Route,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DemoBanner } from '../components/layout/DemoBanner';
import { HyderabadMap } from '../components/map/HyderabadMap';
import { Badge, congestionVariant } from '../components/ui/Badge';
import { PRIMARY_LOCATIONS, getLocationById } from '../data/locations';
import { VEHICLE_TYPE_MAP } from '../data/vehicles';
import { getVehicleRoute, interpolatePolyline } from '../data/routes';

const VEHICLE_ICONS = {
  ambulance: Ambulance,
  'fire-engine': Flame,
  'public-transport': Bus,
};

export function LiveMap() {
  const {
    vehicles,
    focusedVehicleId,
    setFocusedVehicleId,
    simulationRunning,
    setSimulationRunning,
    simulationSpeed,
    setSimulationSpeed,
    mapStyle,
    setMapStyle,
    plannedRoutes,
    selectedRouteId,
    setSelectedRouteId,
    selectedRoute,
    sidebarCollapsed,
    navigateTo,
    showToast,
  } = useApp();

  const [vehicleFilter, setVehicleFilter] = useState('all');
  const [onlyPrimaryLandmarks, setOnlyPrimaryLandmarks] = useState(false);
  const [fitRouteTrigger, setFitRouteTrigger] = useState(1);
  const [focusCoords, setFocusCoords] = useState(null);
  const [focusTrigger, setFocusTrigger] = useState(0);

  // Precompute each demo vehicle's polyline route
  const vehicleRouteMap = useMemo(() => {
    const map = {};
    vehicles.forEach((v) => {
      map[v.id] = getVehicleRoute(v);
    });
    return map;
  }, [vehicles]);

  // Smooth animated progress state (0..1 looping along each route)
  const [progressMap, setProgressMap] = useState(() => {
    const init = {};
    vehicles.forEach((v) => {
      init[v.id] = v.progress ?? 0;
    });
    return init;
  });

  const lastTickRef = useRef(Date.now());

  useEffect(() => {
    if (!simulationRunning) return undefined;
    lastTickRef.current = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      const dtSec = Math.min(0.25, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;

      setProgressMap((prev) => {
        const next = { ...prev };
        vehicles.forEach((v) => {
          const speedFactor =
            v.type === 'ambulance' ? 0.028 : v.type === 'fire-engine' ? 0.022 : 0.016;
          const updated = (prev[v.id] ?? 0) + dtSec * speedFactor * simulationSpeed;
          next[v.id] = updated >= 1 ? updated - 1 : updated;
        });
        return next;
      });
    }, 90);

    return () => clearInterval(interval);
  }, [simulationRunning, simulationSpeed, vehicles]);

  const filteredVehicles = useMemo(() => {
    if (vehicleFilter === 'all') return vehicles;
    return vehicles.filter((v) => v.type === vehicleFilter);
  }, [vehicles, vehicleFilter]);

  const vehiclePositions = useMemo(() => {
    const pos = {};
    vehicles.forEach((v) => {
      const r = vehicleRouteMap[v.id];
      if (r) {
        pos[v.id] = interpolatePolyline(r.waypoints, progressMap[v.id] ?? 0);
      }
    });
    return pos;
  }, [vehicles, vehicleRouteMap, progressMap]);

  // Focus vehicle if navigated here from Dashboard
  useEffect(() => {
    if (!focusedVehicleId) return;
    const pos = vehiclePositions[focusedVehicleId];
    if (pos) {
      setFocusCoords(pos);
      setFocusTrigger((n) => n + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedVehicleId]);

  const handleResetSimulation = () => {
    const init = {};
    vehicles.forEach((v) => {
      init[v.id] = v.progress ?? 0;
    });
    setProgressMap(init);
    showToast('Simulated vehicle positions reset to starting points.', 'info');
  };

  const handleFocusVehicle = (vehicle) => {
    setFocusedVehicleId(vehicle.id);
    const pos = vehiclePositions[vehicle.id];
    if (pos) {
      setFocusCoords(pos);
      setFocusTrigger((n) => n + 1);
    }
  };

  const handleFocusLandmark = (loc) => {
    setFocusedVehicleId(null);
    setFocusCoords(loc.coords);
    setFocusTrigger((n) => n + 1);
  };

  const handleFitRoute = () => {
    if (!selectedRoute) {
      showToast('Select or generate a route in Route Planner first.', 'error');
      return;
    }
    setFocusedVehicleId(null);
    setFitRouteTrigger((n) => n + 1);
    showToast(`Map fitted to ${selectedRoute.name}`, 'info');
  };

  return (
    <div className="space-y-4 animate-page-in">
      <DemoBanner />

      {/* Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-3.5">
        {/* Simulation playback controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSimulationRunning((r) => !r)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
              simulationRunning
                ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                : 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
            }`}
          >
            {simulationRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause Demo
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Play Demo
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSimulationSpeed((s) => (s === 1 ? 2 : 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-2 font-mono text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
            title="Toggle simulated movement speed"
          >
            Speed: {simulationSpeed}×
          </button>

          <button
            type="button"
            onClick={handleResetSimulation}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            title="Reset demo vehicles to initial positions"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {/* Map view & filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleFitRoute}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fit Selected Route
          </button>

          <button
            type="button"
            onClick={() => setOnlyPrimaryLandmarks((p) => !p)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
              onlyPrimaryLandmarks
                ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:text-white'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            {onlyPrimaryLandmarks ? '6 Key Landmarks' : 'All 12 Nodes'}
          </button>

          <button
            type="button"
            onClick={() => setMapStyle((s) => (s === 'dark' ? 'standard' : 'dark'))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
            title="Switch between dark-styled and standard OpenStreetMap tiles"
          >
            <Layers className="h-3.5 w-3.5 text-sky-400" />
            OSM: {mapStyle === 'dark' ? 'Dark' : 'Standard'}
          </button>
        </div>
      </div>

      {/* Vehicle Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Show Vehicles:
        </span>
        {[
          { id: 'all', label: `All (${vehicles.length})` },
          { id: 'ambulance', label: 'Ambulance' },
          { id: 'fire-engine', label: 'Fire Engine' },
          { id: 'public-transport', label: 'Public Transport' },
        ].map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setVehicleFilter(chip.id)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
              vehicleFilter === chip.id
                ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                : 'border-slate-700/70 bg-slate-900/60 text-slate-400 hover:border-slate-600 hover:text-slate-200'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Map + Side Inspector */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <HyderabadMap
            heightClass="h-[520px] sm:h-[580px]"
            routes={plannedRoutes}
            selectedRouteId={selectedRouteId}
            onSelectRoute={(id) => {
              setSelectedRouteId(id);
              const found = plannedRoutes.find((r) => r.id === id);
              if (found) showToast(`Highlighted corridor: ${found.name}`, 'info');
            }}
            originId={selectedRoute?.originId}
            destinationId={selectedRoute?.destinationId}
            onlyPrimaryLandmarks={onlyPrimaryLandmarks}
            vehicles={filteredVehicles}
            vehiclePositions={vehiclePositions}
            focusedVehicleId={focusedVehicleId}
            onVehicleClick={handleFocusVehicle}
            onLandmarkClick={handleFocusLandmark}
            mapStyle={mapStyle}
            fitRouteTrigger={fitRouteTrigger}
            focusCoords={focusCoords}
            focusTrigger={focusTrigger}
            resizeSignal={sidebarCollapsed}
          />
        </div>

        {/* Right Side Control Panel */}
        <aside className="flex flex-col gap-4 xl:col-span-4">
          {/* Selected Route Card */}
          {selectedRoute && (
            <div className="rounded-2xl border border-sky-500/30 bg-[#0a1428]/90 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                    Active Highlighted Corridor
                  </p>
                  <h3 className="mt-0.5 text-sm font-bold text-white">
                    {selectedRoute.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedRoute.originName} → {selectedRoute.destinationName}
                  </p>
                </div>
                <Badge variant={congestionVariant(selectedRoute.congestionLevel)}>
                  {selectedRoute.congestionLevel}
                </Badge>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#060f20] p-2.5 text-center text-xs">
                <div>
                  <p className="text-[10px] text-slate-400">Distance</p>
                  <p className="font-mono font-bold text-white">{selectedRoute.distanceKm} km</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Est. ETA</p>
                  <p className="font-mono font-bold text-sky-300">~{selectedRoute.durationMin} min</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Signals</p>
                  <p className="font-mono font-bold text-slate-200">{selectedRoute.signals}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('route-planner')}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-200"
              >
                <Route className="h-3.5 w-3.5" />
                Modify Route in Planner
              </button>
            </div>
          )}

          {/* Key Landmarks Quick Jump */}
          <div className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Hyderabad Key Landmarks
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Click any landmark to pan &amp; inspect demo status
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {PRIMARY_LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => handleFocusLandmark(loc)}
                  className="flex items-center justify-between gap-1.5 rounded-xl border border-slate-800 bg-[#071022] px-2.5 py-2 text-left text-xs font-medium text-slate-200 transition-all hover:border-sky-400/50 hover:bg-[#0d1a34] hover:text-white"
                >
                  <span className="truncate">{loc.name}</span>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      loc.simulatedCongestion === 'High'
                        ? 'bg-rose-400'
                        : loc.simulatedCongestion === 'Low'
                        ? 'bg-emerald-400'
                        : 'bg-amber-400'
                    }`}
                    title={`Simulated congestion: ${loc.simulatedCongestion}`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Demo Vehicles List */}
          <div className="rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Simulated Units ({filteredVehicles.length})
            </h3>
            <div className="mt-3 max-h-[220px] space-y-2 overflow-y-auto pr-1">
              {filteredVehicles.map((v) => {
                const vt = VEHICLE_TYPE_MAP[v.type];
                const Icon = VEHICLE_ICONS[v.type] || Ambulance;
                const isFocused = focusedVehicleId === v.id;
                const origin = getLocationById(v.originId);
                const dest = getLocationById(v.destinationId);

                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleFocusVehicle(v)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition-all ${
                      isFocused
                        ? 'border-sky-400/60 bg-sky-500/15'
                        : 'border-slate-800 bg-[#071022] hover:border-slate-600'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${vt?.bgClass}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-white">{v.id}</p>
                        <p className="truncate text-[10px] text-slate-400">
                          {origin?.name} → {dest?.name}
                        </p>
                      </div>
                    </div>
                    <Crosshair
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isFocused ? 'text-sky-300' : 'text-slate-500'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

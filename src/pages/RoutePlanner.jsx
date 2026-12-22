import { useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  ArrowRight,
  ArrowUpDown,
  Bus,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Map,
  Navigation,
  Route,
  Sparkles,
  TrafficCone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DemoBanner } from '../components/layout/DemoBanner';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { Badge, congestionVariant } from '../components/ui/Badge';
import { HyderabadMap } from '../components/map/HyderabadMap';
import { HYDERABAD_LOCATIONS, getLocationById } from '../data/locations';
import { VEHICLE_TYPES, VEHICLE_TYPE_MAP } from '../data/vehicles';
import { generateSampleRoutes } from '../data/routes';

const VEHICLE_ICONS = {
  ambulance: Ambulance,
  'fire-engine': Flame,
  'public-transport': Bus,
};

const QUICK_PRESETS = [
  { label: 'Hussain Sagar → HITEC City', origin: 'hussain-sagar', dest: 'hitec-city' },
  { label: 'Secunderabad → Charminar', origin: 'secunderabad', dest: 'charminar' },
  { label: 'Gachibowli → LB Nagar', origin: 'gachibowli', dest: 'lb-nagar' },
];

export function RoutePlanner() {
  const {
    plannerOriginId,
    setPlannerOriginId,
    plannerDestinationId,
    setPlannerDestinationId,
    plannerVehicleType,
    setPlannerVehicleType,
    plannedRoutes,
    setPlannedRoutes,
    selectedRouteId,
    setSelectedRouteId,
    selectedRoute,
    mapStyle,
    sidebarCollapsed,
    navigateTo,
    addActivity,
    showToast,
  } = useApp();

  const [isSearching, setIsSearching] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ origin: '', destination: '' });
  const [fitTrigger, setFitTrigger] = useState(1);

  const handleSwap = () => {
    setPlannerOriginId(plannerDestinationId);
    setPlannerDestinationId(plannerOriginId);
    setFormError('');
    setFieldErrors({ origin: '', destination: '' });
  };

  const runSearch = (originId, destinationId, vehicleType) => {
    const nextFieldErrors = { origin: '', destination: '' };
    if (!originId) nextFieldErrors.origin = 'Please select an origin location.';
    if (!destinationId) nextFieldErrors.destination = 'Please select a destination location.';

    if (nextFieldErrors.origin || nextFieldErrors.destination) {
      setFieldErrors(nextFieldErrors);
      setFormError('Select both origin and destination to find simulated routes.');
      return;
    }

    if (originId === destinationId) {
      setFieldErrors({
        origin: 'Origin and destination must differ.',
        destination: 'Choose a different destination.',
      });
      setFormError('Origin and destination cannot be the same location.');
      showToast('Please choose two different Hyderabad locations.', 'error');
      return;
    }

    setFieldErrors({ origin: '', destination: '' });
    setFormError('');
    setIsSearching(true);

    // Subtle simulated calculation feedback for realistic UX
    setTimeout(() => {
      const results = generateSampleRoutes(originId, destinationId, vehicleType);
      setPlannedRoutes(results);
      setSelectedRouteId(results[0]?.id || null);
      setFitTrigger((n) => n + 1);
      setIsSearching(false);

      const o = getLocationById(originId);
      const d = getLocationById(destinationId);
      const vt = VEHICLE_TYPE_MAP[vehicleType];

      addActivity({
        vehicleId: `${vt?.shortLabel}-DEMO`,
        vehicleType,
        title: `Planned ${vt?.label} demo route`,
        route: `${o?.name} → ${d?.name}`,
        eta: `${results[0]?.durationMin} min`,
        congestion: results[0]?.congestionLevel || 'Moderate',
        status: 'Active',
      });

      showToast(
        `Loaded 3 simulated routes from ${o?.name} to ${d?.name} (${vt?.label}).`,
        'success'
      );
    }, 420);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(plannerOriginId, plannerDestinationId, plannerVehicleType);
  };

  const handlePreset = (preset) => {
    setPlannerOriginId(preset.origin);
    setPlannerDestinationId(preset.dest);
    runSearch(preset.origin, preset.dest, plannerVehicleType);
  };

  const handleSelectRouteCard = (route) => {
    setSelectedRouteId(route.id);
    setFitTrigger((n) => n + 1);
    showToast(`Selected "${route.name}" — highlighted on map.`, 'info');
  };

  return (
    <div className="space-y-5 animate-page-in">
      <DemoBanner />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Planner Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 rounded-2xl border border-slate-700/55 bg-[#0a1428]/90 p-5 xl:col-span-5"
          noValidate
        >
          <div>
            <h2 className="text-lg font-bold text-white">Plan Demo Corridor</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Search Hyderabad locations, pick a vehicle profile, and compare 3 sample routes.
            </p>
          </div>

          {/* Origin + Swap + Destination */}
          <div className="space-y-3">
            <SearchableSelect
              id="planner-origin"
              label="Origin Location"
              value={plannerOriginId}
              onChange={(val) => {
                setPlannerOriginId(val);
                setFieldErrors((p) => ({ ...p, origin: '' }));
                setFormError('');
              }}
              options={HYDERABAD_LOCATIONS}
              disabledId={plannerDestinationId}
              error={fieldErrors.origin}
            />

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSwap}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-[#060f20] px-3 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:border-sky-400/50 hover:text-sky-300"
                title="Swap origin and destination"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                Swap Locations
              </button>
            </div>

            <SearchableSelect
              id="planner-destination"
              label="Destination Location"
              value={plannerDestinationId}
              onChange={(val) => {
                setPlannerDestinationId(val);
                setFieldErrors((p) => ({ ...p, destination: '' }));
                setFormError('');
              }}
              options={HYDERABAD_LOCATIONS}
              disabledId={plannerOriginId}
              error={fieldErrors.destination}
            />
          </div>

          {/* Quick Demo Presets */}
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Quick Sample Pairs
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handlePreset(preset)}
                  className="rounded-lg border border-slate-700/70 bg-[#071022] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-sky-400/45 hover:text-sky-200"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vehicle Type Selection */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Vehicle Profile
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {VEHICLE_TYPES.map((vt) => {
                const Icon = VEHICLE_ICONS[vt.id] || Ambulance;
                const active = plannerVehicleType === vt.id;
                return (
                  <button
                    key={vt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPlannerVehicleType(vt.id)}
                    className={`flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-sky-400/70 bg-sky-500/15 shadow-sm shadow-sky-950/60'
                        : 'border-slate-700/70 bg-[#060f20] hover:border-slate-600'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border ${vt.bgClass}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold text-white">{vt.label}</span>
                    <span className="text-[10px] leading-tight text-slate-400">
                      {vt.priorityLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Validation error alert */}
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition-all hover:from-sky-400 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Calculating Sample Routes...
              </>
            ) : (
              <>
                <Navigation className="h-4 w-4" />
                Find Route
              </>
            )}
          </button>

          <p className="text-[11px] leading-relaxed text-slate-400">
            Estimates use static demo distance &amp; congestion multipliers for demonstration — not real-time traffic or AI routing.
          </p>
        </form>

        {/* Right: Map Preview + 3 Alternative Routes */}
        <div className="space-y-5 xl:col-span-7">
          <HyderabadMap
            heightClass="h-[360px] sm:h-[400px]"
            routes={plannedRoutes}
            selectedRouteId={selectedRouteId}
            onSelectRoute={(id) => {
              setSelectedRouteId(id);
              setFitTrigger((n) => n + 1);
            }}
            originId={selectedRoute?.originId || plannerOriginId}
            destinationId={selectedRoute?.destinationId || plannerDestinationId}
            onlyPrimaryLandmarks
            mapStyle={mapStyle}
            fitRouteTrigger={fitTrigger}
            resizeSignal={sidebarCollapsed}
            compact
          />

          {/* Three Alternative Sample Route Cards */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Route className="h-4 w-4 text-sky-400" />
                <h3 className="text-sm font-bold text-white">
                  Alternative Sample Routes ({plannedRoutes.length})
                </h3>
              </div>
              {selectedRoute && (
                <button
                  type="button"
                  onClick={() => navigateTo('live-map')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/25"
                >
                  <Map className="h-3.5 w-3.5" />
                  Track on Live Map
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {plannedRoutes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0a1428]/70 p-8 text-center">
                <p className="text-sm font-semibold text-slate-200">No routes generated yet</p>
                <p className="mt-1 text-xs text-slate-400">
                  Choose an origin, destination, and vehicle profile, then click Find Route.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {plannedRoutes.map((route) => {
                  const isSelected = route.id === selectedRoute?.id;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => handleSelectRouteCard(route)}
                      aria-pressed={isSelected}
                      className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                        isSelected
                          ? 'border-sky-400/75 bg-gradient-to-b from-sky-500/15 to-[#0a162e] shadow-lg shadow-sky-950/50'
                          : 'border-slate-700/60 bg-[#0a1428]/90 hover:border-slate-500 hover:bg-[#0d1a34]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: route.color }}
                            />
                            {route.tag}
                          </span>
                          {isSelected ? (
                            <CheckCircle2 className="h-4 w-4 text-sky-400" />
                          ) : route.isRecommended ? (
                            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                          ) : null}
                        </div>

                        <h4 className="mt-2 text-sm font-bold text-white leading-snug">
                          {route.name}
                        </h4>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                          {route.corridor}
                        </p>
                      </div>

                      <div className="mt-4 space-y-2.5 border-t border-slate-800 pt-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-sky-300">
                            <Clock className="h-3.5 w-3.5" />
                            ~{route.durationMin} min
                          </span>
                          <span className="font-mono font-semibold text-slate-200">
                            {route.distanceKm} km
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={congestionVariant(route.congestionLevel)}>
                            {route.congestionLevel}
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                            <TrafficCone className="h-3 w-3" />
                            {route.signals} signals
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

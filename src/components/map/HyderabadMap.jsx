import { useMemo } from 'react';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
} from 'react-leaflet';
import { HYDERABAD_CENTER, HYDERABAD_LOCATIONS, getLocationById } from '../../data/locations';
import { VEHICLE_TYPE_MAP } from '../../data/vehicles';
import { MapController } from './MapController';
import {
  createEndpointIcon,
  createLandmarkIcon,
  createVehicleIcon,
} from './VehicleIcons';
import { Badge, congestionVariant } from '../ui/Badge';

export function HyderabadMap({
  heightClass = 'h-[520px]',
  routes = [],
  selectedRouteId = null,
  onSelectRoute = null,
  originId = null,
  destinationId = null,
  showLandmarks = true,
  onlyPrimaryLandmarks = false,
  vehicles = [],
  vehiclePositions = {},
  focusedVehicleId = null,
  onVehicleClick = null,
  onLandmarkClick = null,
  mapStyle = 'dark',
  fitRouteTrigger = 0,
  focusCoords = null,
  focusTrigger = 0,
  resizeSignal = null,
  showLegend = true,
  compact = false,
}) {
  const landmarkList = useMemo(() => {
    if (!showLandmarks) return [];
    return onlyPrimaryLandmarks
      ? HYDERABAD_LOCATIONS.filter((l) => l.primary)
      : HYDERABAD_LOCATIONS;
  }, [showLandmarks, onlyPrimaryLandmarks]);

  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) || routes[0] || null,
    [routes, selectedRouteId]
  );

  const originLoc = originId ? getLocationById(originId) : null;
  const destinationLoc = destinationId ? getLocationById(destinationId) : null;

  const originIcon = useMemo(() => createEndpointIcon('origin'), []);
  const destinationIcon = useMemo(() => createEndpointIcon('destination'), []);

  const vehicleIcons = useMemo(() => {
    const types = ['ambulance', 'fire-engine', 'public-transport'];
    const cache = {};
    types.forEach((type) => {
      cache[`${type}:false`] = createVehicleIcon(type, false);
      cache[`${type}:true`] = createVehicleIcon(type, true);
    });
    return cache;
  }, []);

  const landmarkIcons = useMemo(() => {
    const map = {};
    HYDERABAD_LOCATIONS.forEach((loc) => {
      map[loc.id] = createLandmarkIcon(loc);
    });
    return map;
  }, []);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-700/65 bg-[#071124] ${heightClass} ${
        mapStyle === 'dark' ? 'map-dark-tiles' : ''
      }`}
    >
      <MapContainer
        center={HYDERABAD_CENTER}
        zoom={12}
        minZoom={10}
        maxZoom={17}
        scrollWheelZoom
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          fitRouteTrigger={fitRouteTrigger}
          routeWaypoints={selectedRoute ? selectedRoute.waypoints : null}
          focusCoords={focusCoords}
          focusTrigger={focusTrigger}
          resizeSignal={resizeSignal}
        />

        {/* Alternative route polylines (render non-selected underneath) */}
        {routes
          .filter((route) => route.id !== selectedRoute?.id)
          .map((route) => (
            <Polyline
              key={route.id}
              positions={route.waypoints}
              pathOptions={{
                color: route.color,
                weight: 4,
                opacity: 0.45,
                dashArray: route.dashArray || '6 8',
              }}
              eventHandlers={{
                click: () => onSelectRoute && onSelectRoute(route.id),
              }}
            >
              <Tooltip sticky className="rr-tooltip">
                <span>
                  {route.tag}: {route.distanceKm} km • ~{route.durationMin} min (Click to select)
                </span>
              </Tooltip>
            </Polyline>
          ))}

        {/* Highlighted selected route polyline */}
        {selectedRoute && (
          <>
            <Polyline
              positions={selectedRoute.waypoints}
              pathOptions={{
                color: '#0284c7',
                weight: 11,
                opacity: 0.25,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            />
            <Polyline
              positions={selectedRoute.waypoints}
              pathOptions={{
                color: selectedRoute.color || '#38bdf8',
                weight: 5.5,
                opacity: 0.96,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            >
              <Tooltip sticky className="rr-tooltip">
                <span>
                  {selectedRoute.name} • {selectedRoute.distanceKm} km • ~{selectedRoute.durationMin} min (Simulated)
                </span>
              </Tooltip>
            </Polyline>
          </>
        )}

        {/* Clickable Hyderabad landmark markers */}
        {landmarkList.map((loc) => (
          <Marker
            key={loc.id}
            position={loc.coords}
            icon={landmarkIcons[loc.id]}
            eventHandlers={{
              click: () => onLandmarkClick && onLandmarkClick(loc),
            }}
          >
            <Tooltip
              direction="top"
              offset={[0, -8]}
              permanent={loc.primary && !compact}
              className="rr-tooltip"
            >
              {loc.name}
            </Tooltip>
            <Popup>
              <div className="min-w-[200px] space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-white">{loc.name}</h4>
                    <p className="text-[11px] text-slate-400">{loc.zone}</p>
                  </div>
                  <Badge variant={congestionVariant(loc.simulatedCongestion)}>
                    {loc.simulatedCongestion}
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {loc.description}
                </p>
                <div className="border-t border-slate-700/70 pt-2 text-[11px] text-slate-400">
                  <p>
                    <span className="font-semibold text-slate-200">Nearby:</span>{' '}
                    {loc.landmarks}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-sky-300">
                    {loc.coords[0].toFixed(4)}° N, {loc.coords[1].toFixed(4)}° E
                  </p>
                  <p className="mt-1 text-[10px] text-amber-300/90">
                    Simulated demo congestion index: {loc.congestionScore}/100
                  </p>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Origin & Destination Markers */}
        {originLoc && (
          <Marker position={originLoc.coords} icon={originIcon} zIndexOffset={600}>
            <Popup>
              <div className="min-w-[160px]">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Route Origin (A)
                </p>
                <p className="mt-0.5 text-sm font-bold text-white">{originLoc.name}</p>
                <p className="text-[11px] text-slate-400">{originLoc.zone}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {destinationLoc && (
          <Marker position={destinationLoc.coords} icon={destinationIcon} zIndexOffset={600}>
            <Popup>
              <div className="min-w-[160px]">
                <p className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                  Route Destination (B)
                </p>
                <p className="mt-0.5 text-sm font-bold text-white">{destinationLoc.name}</p>
                <p className="text-[11px] text-slate-400">{destinationLoc.zone}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Animated Demo Vehicle Markers */}
        {vehicles.map((vehicle) => {
          const pos = vehiclePositions[vehicle.id];
          if (!pos) return null;
          const vt = VEHICLE_TYPE_MAP[vehicle.type];
          const isFocused = focusedVehicleId === vehicle.id;

          return (
            <Marker
              key={vehicle.id}
              position={pos}
              icon={vehicleIcons[`${vehicle.type}:${isFocused}`] || vehicleIcons['ambulance:false']}
              zIndexOffset={isFocused ? 950 : 750}
              eventHandlers={{
                click: () => onVehicleClick && onVehicleClick(vehicle),
              }}
            >
              <Tooltip direction="top" offset={[0, -18]} className="rr-tooltip">
                {vehicle.id} • {vt?.label} (Demo)
              </Tooltip>
              <Popup>
                <div className="min-w-[210px] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">{vehicle.id}</span>
                    <Badge variant={vehicle.type === 'ambulance' ? 'high' : vehicle.type === 'fire-engine' ? 'moderate' : 'info'}>
                      {vt?.label}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-300">{vehicle.crewNote}</p>
                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-900/75 p-2 text-[11px]">
                    <div>
                      <p className="text-slate-400">Sim. Speed</p>
                      <p className="font-mono font-semibold text-white">{vehicle.speedKmh} km/h</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Est. ETA</p>
                      <p className="font-mono font-semibold text-sky-300">~{vehicle.etaMin} min</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-amber-300/90">
                    Simulated demo unit — not live GPS tracking.
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Overlay Map Legend */}
      {showLegend && (
        <div className="pointer-events-auto absolute bottom-3 left-3 z-[500] max-w-[260px] rounded-xl border border-slate-700/75 bg-[#071022]/90 px-3 py-2.5 text-[11px] text-slate-200 shadow-xl backdrop-blur-md">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Map Legend (Demo)
          </p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              Ambulance
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Fire Engine
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
              Public Bus
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Origin (A)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded-full bg-sky-400" />
              Selected Route
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-violet-400" />
              Alt Corridor
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

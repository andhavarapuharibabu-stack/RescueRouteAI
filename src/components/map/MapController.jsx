import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

export function MapController({
  fitRouteTrigger,
  routeWaypoints,
  focusCoords,
  focusTrigger,
  resizeSignal,
}) {
  const map = useMap();

  // Invalidate map size when mounted or sidebar toggles so tiles never clip
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize({ animate: false });
    }, 240);
    return () => clearTimeout(timer);
  }, [map, resizeSignal]);

  // Fit bounds to selected route whenever requested or route changes
  useEffect(() => {
    if (!routeWaypoints || routeWaypoints.length < 2) return;
    const bounds = L.latLngBounds(routeWaypoints);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14, animate: true, duration: 0.7 });
  }, [map, fitRouteTrigger, routeWaypoints]);

  // Fly to a focused vehicle or landmark when requested
  useEffect(() => {
    if (!focusCoords) return;
    map.flyTo(focusCoords, 13.5, { animate: true, duration: 0.85 });
  }, [map, focusCoords, focusTrigger]);

  return null;
}

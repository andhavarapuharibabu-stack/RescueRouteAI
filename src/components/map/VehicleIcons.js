import L from 'leaflet';

const VEHICLE_SVG = {
  ambulance: `
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
      <path d="M12 5v14M5 12h14"/>
    </svg>
  `,
  'fire-engine': `
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
      <path d="M12.5 2.3c.6 2.8-1.4 4.8-1.4 7.1 0 1.4.9 2.4 2 2.4 1.3 0 2.1-1.2 1.8-3.1 2.1 1.6 3.6 4.1 3.6 6.8a6.5 6.5 0 0 1-13 0c0-3.2 2.2-6 4.5-8.4.9-.9 1.9-2.2 2.5-4.8Z"/>
    </svg>
  `,
  'public-transport': `
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <rect x="4" y="4" width="16" height="13" rx="2.5"/>
      <path d="M4 11h16M8 17v2M16 17v2"/>
      <circle cx="8" cy="14" r="1" fill="currentColor"/>
      <circle cx="16" cy="14" r="1" fill="currentColor"/>
    </svg>
  `,
};

const VEHICLE_COLORS = {
  ambulance: { bg: '#e11d48', ring: '#fb7185', text: '#fff1f2' },
  'fire-engine': { bg: '#d97706', ring: '#fbbf24', text: '#fffbeb' },
  'public-transport': { bg: '#0284c7', ring: '#38bdf8', text: '#f0f9ff' },
};

export function createVehicleIcon(type, isFocused = false) {
  const palette = VEHICLE_COLORS[type] || VEHICLE_COLORS.ambulance;
  const svg = VEHICLE_SVG[type] || VEHICLE_SVG.ambulance;
  const size = isFocused ? 40 : 32;

  return L.divIcon({
    className: 'rr-div-icon',
    html: `
      <div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;color:${palette.ring};">
        <span class="marker-pulse-ring" style="opacity:${isFocused ? 0.95 : 0.6};"></span>
        <div style="
          width:${size}px;
          height:${size}px;
          border-radius:9999px;
          background:${palette.bg};
          color:${palette.text};
          border:2.5px solid ${isFocused ? '#ffffff' : palette.ring};
          display:flex;
          align-items:center;
          justify-content:center;
          box-shadow:0 8px 20px rgba(2,6,23,0.65);
          transform:${isFocused ? 'scale(1.06)' : 'scale(1)'};
        ">
          ${svg}
        </div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export function createLandmarkIcon(location) {
  const congestionDot =
    location.simulatedCongestion === 'High'
      ? '#fb7185'
      : location.simulatedCongestion === 'Low'
      ? '#34d399'
      : '#fbbf24';

  const isPrimary = location.primary;
  const width = isPrimary ? 16 : 12;

  return L.divIcon({
    className: 'rr-div-icon',
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:${width}px;height:${width}px;">
        <div style="
          width:${width}px;
          height:${width}px;
          border-radius:9999px;
          background:${isPrimary ? '#0ea5e9' : '#334155'};
          border:2px solid ${isPrimary ? '#e0f2fe' : '#94a3b8'};
          box-shadow:0 0 0 3px rgba(14,165,233,${isPrimary ? '0.28' : '0.1'}), 0 4px 12px rgba(2,6,23,0.7);
          position:relative;
        ">
          <span style="
            position:absolute;
            right:-3px;
            top:-3px;
            width:6px;
            height:6px;
            border-radius:9999px;
            background:${congestionDot};
            border:1px solid #060d1f;
          "></span>
        </div>
      </div>
    `,
    iconSize: [width, width],
    iconAnchor: [width / 2, width / 2],
    popupAnchor: [0, -width],
  });
}

export function createEndpointIcon(kind) {
  const isOrigin = kind === 'origin';
  const color = isOrigin ? '#10b981' : '#f43f5e';
  const label = isOrigin ? 'A' : 'B';

  return L.divIcon({
    className: 'rr-div-icon',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-6px);">
        <div style="
          width:28px;
          height:28px;
          border-radius:9999px 9999px 9999px 0;
          transform:rotate(-45deg);
          background:${color};
          border:2px solid #ffffff;
          display:flex;
          align-items:center;
          justify-content:center;
          box-shadow:0 8px 18px rgba(2,6,23,0.65);
        ">
          <span style="transform:rotate(45deg);color:#ffffff;font-weight:800;font-size:12px;font-family:Inter,sans-serif;">
            ${label}
          </span>
        </div>
      </div>
    `,
    iconSize: [28, 34],
    iconAnchor: [14, 30],
    popupAnchor: [0, -28],
  });
}

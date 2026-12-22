import { getLocationById } from './locations';
import { VEHICLE_TYPE_MAP } from './vehicles';

// Haversine distance in km multiplied by a realistic urban road factor
function haversineKm([lat1, lng1], [lat2, lng2]) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function polylineDistanceKm(points) {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += haversineKm(points[i - 1], points[i]);
  }
  return total;
}

// Interpolate a smooth slightly curved corridor between two points for any arbitrary pair
function buildCurvedPath(start, end, curveOffset = 0, midPoints = []) {
  if (midPoints.length > 0) {
    return [start, ...midPoints, end];
  }
  const [lat1, lng1] = start;
  const [lat2, lng2] = end;
  const dLat = lat2 - lat1;
  const dLng = lng2 - lng1;
  const len = Math.hypot(dLat, dLng) || 0.001;
  const perpLat = -dLng / len;
  const perpLng = dLat / len;

  const steps = 6;
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const wave = Math.sin(t * Math.PI);
    const lat = lat1 + dLat * t + perpLat * curveOffset * wave;
    const lng = lng1 + dLng * t + perpLng * curveOffset * wave;
    pts.push([Number(lat.toFixed(5)), Number(lng.toFixed(5))]);
  }
  return pts;
}

// Curated multi-waypoint Hyderabad corridors for popular demo pairs
const CURATED_CORRIDORS = {
  'hussain-sagar__hitec-city': [
    {
      name: 'Begumpet – Madhapur Arterial',
      corridor: 'Necklace Rd → Begumpet → Jubilee Hills → HITEC',
      waypoints: [
        [17.4239, 78.4738],
        [17.4342, 78.4586],
        [17.4418, 78.4426],
        [17.4379, 78.4214],
        [17.4461, 78.3992],
        [17.4435, 78.3772],
      ],
      congestionLevel: 'Moderate',
      congestionScore: 54,
      signals: 11,
      speedMultiplier: 1.05,
    },
    {
      name: 'Banjara Hills Flyover Link',
      corridor: 'Khairatabad → Banjara Hills → KBR Park → Raidurg',
      waypoints: [
        [17.4239, 78.4738],
        [17.4161, 78.4561],
        [17.4156, 78.4347],
        [17.4218, 78.4142],
        [17.4316, 78.3924],
        [17.4435, 78.3772],
      ],
      congestionLevel: 'High',
      congestionScore: 71,
      signals: 14,
      speedMultiplier: 0.88,
    },
    {
      name: 'Sanathnagar – Kukatpally Bypass',
      corridor: 'Tank Bund → Ameerpet → Erragadda → KPHB → HITEC',
      waypoints: [
        [17.4239, 78.4738],
        [17.4447, 78.4664],
        [17.4568, 78.4388],
        [17.4728, 78.4136],
        [17.4669, 78.391],
        [17.4435, 78.3772],
      ],
      congestionLevel: 'Low',
      congestionScore: 33,
      signals: 9,
      speedMultiplier: 0.96,
    },
  ],
  'secunderabad__charminar': [
    {
      name: 'Tank Bund – Afzalgunj Spine',
      corridor: 'Secunderabad → Tank Bund → Basheerbagh → Charminar',
      waypoints: [
        [17.4399, 78.4983],
        [17.4294, 78.4846],
        [17.4126, 78.4783],
        [17.3941, 78.4765],
        [17.3765, 78.4742],
        [17.3616, 78.4747],
      ],
      congestionLevel: 'Moderate',
      congestionScore: 58,
      signals: 12,
      speedMultiplier: 1.0,
    },
    {
      name: 'RTC X Roads – Koti Direct',
      corridor: 'Secunderabad → Musheerabad → Koti → Nayapul',
      waypoints: [
        [17.4399, 78.4983],
        [17.4192, 78.4968],
        [17.4006, 78.4926],
        [17.3842, 78.4854],
        [17.3712, 78.481],
        [17.3616, 78.4747],
      ],
      congestionLevel: 'High',
      congestionScore: 79,
      signals: 16,
      speedMultiplier: 0.82,
    },
    {
      name: 'Amberpet – Chaderghat Bypass',
      corridor: 'Secunderabad → Tarnaka → Amberpet → Malakpet → Charminar',
      waypoints: [
        [17.4399, 78.4983],
        [17.4272, 78.5214],
        [17.3988, 78.5211],
        [17.3769, 78.5048],
        [17.3652, 78.4892],
        [17.3616, 78.4747],
      ],
      congestionLevel: 'Low',
      congestionScore: 36,
      signals: 10,
      speedMultiplier: 0.94,
    },
  ],
  'gachibowli__lb-nagar': [
    {
      name: 'Mehdipatnam – PVNR Connector',
      corridor: 'Gachibowli → Tolichowki → Mehdipatnam → Malakpet → LB Nagar',
      waypoints: [
        [17.4401, 78.3489],
        [17.4184, 78.3822],
        [17.395, 78.44],
        [17.3788, 78.4835],
        [17.3688, 78.5247],
        [17.3457, 78.5522],
      ],
      congestionLevel: 'Moderate',
      congestionScore: 61,
      signals: 15,
      speedMultiplier: 1.04,
    },
    {
      name: 'Central Arterial via Banjara Hills',
      corridor: 'Gachibowli → Jubilee → Banjara → Koti → Dilsukhnagar',
      waypoints: [
        [17.4401, 78.3489],
        [17.4311, 78.3958],
        [17.4156, 78.4347],
        [17.3948, 78.4792],
        [17.3688, 78.5247],
        [17.3457, 78.5522],
      ],
      congestionLevel: 'High',
      congestionScore: 77,
      signals: 19,
      speedMultiplier: 0.85,
    },
    {
      name: 'Southern Ring Bypass (Simulated)',
      corridor: 'Gachibowli → Rajendranagar → Chandrayangutta → LB Nagar',
      waypoints: [
        [17.4401, 78.3489],
        [17.3964, 78.3592],
        [17.3492, 78.3886],
        [17.3264, 78.4584],
        [17.3318, 78.5142],
        [17.3457, 78.5522],
      ],
      congestionLevel: 'Low',
      congestionScore: 29,
      signals: 7,
      speedMultiplier: 1.16,
    },
  ],
  'lb-nagar__hussain-sagar': [
    {
      name: 'Dilsukhnagar – Koti – Tank Bund',
      corridor: 'LB Nagar → Dilsukhnagar → Koti → Secretariat → Hussain Sagar',
      waypoints: [
        [17.3457, 78.5522],
        [17.3688, 78.5247],
        [17.3812, 78.4978],
        [17.3982, 78.4814],
        [17.4146, 78.4748],
        [17.4239, 78.4738],
      ],
      congestionLevel: 'Moderate',
      congestionScore: 56,
      signals: 13,
      speedMultiplier: 1.02,
    },
    {
      name: 'Uppal – Tarnaka East Loop',
      corridor: 'LB Nagar → Nagole → Uppal → Tarnaka → Tank Bund',
      waypoints: [
        [17.3457, 78.5522],
        [17.3765, 78.5594],
        [17.4058, 78.5591],
        [17.4242, 78.5262],
        [17.4268, 78.4986],
        [17.4239, 78.4738],
      ],
      congestionLevel: 'Low',
      congestionScore: 34,
      signals: 9,
      speedMultiplier: 1.08,
    },
    {
      name: 'Old City Inner Link',
      corridor: 'LB Nagar → Santoshnagar → Afzalgunj → Nampally → Lake',
      waypoints: [
        [17.3457, 78.5522],
        [17.3484, 78.5082],
        [17.3598, 78.4796],
        [17.3878, 78.4712],
        [17.4094, 78.4694],
        [17.4239, 78.4738],
      ],
      congestionLevel: 'High',
      congestionScore: 76,
      signals: 16,
      speedMultiplier: 0.84,
    },
  ],
  'hitec-city__gachibowli': [
    {
      name: 'Mindspace – Bio-Diversity Express',
      corridor: 'Cyber Towers → Mindspace → Bio-Diversity → Gachibowli',
      waypoints: [
        [17.4435, 78.3772],
        [17.4408, 78.3688],
        [17.4342, 78.3604],
        [17.4368, 78.3536],
        [17.4401, 78.3489],
      ],
      congestionLevel: 'Moderate',
      congestionScore: 49,
      signals: 4,
      speedMultiplier: 1.06,
    },
    {
      name: 'Kondapur – Botanical Garden Rd',
      corridor: 'HITEC → Kondapur → Botanical Garden → Gachibowli',
      waypoints: [
        [17.4435, 78.3772],
        [17.4562, 78.3694],
        [17.4551, 78.3562],
        [17.4472, 78.3514],
        [17.4401, 78.3489],
      ],
      congestionLevel: 'Low',
      congestionScore: 31,
      signals: 5,
      speedMultiplier: 0.98,
    },
    {
      name: 'Raidurg – ISB Link',
      corridor: 'HITEC → Raidurg Metro → Khajaguda → Gachibowli',
      waypoints: [
        [17.4435, 78.3772],
        [17.4294, 78.3788],
        [17.4228, 78.3642],
        [17.4302, 78.3526],
        [17.4401, 78.3489],
      ],
      congestionLevel: 'High',
      congestionScore: 68,
      signals: 6,
      speedMultiplier: 0.87,
    },
  ],
};

const ROUTE_STYLES = [
  {
    idSuffix: 'primary',
    tag: 'Recommended',
    color: '#38bdf8',
    dashArray: null,
    summary: 'Balanced travel time with simulated arterial signal priority.',
  },
  {
    idSuffix: 'alternate',
    tag: 'Balanced Alt',
    color: '#a78bfa',
    dashArray: '8 6',
    summary: 'Inner-city corridor alternative for road-blockage contingencies.',
  },
  {
    idSuffix: 'bypass',
    tag: 'Low Congestion',
    color: '#34d399',
    dashArray: '4 6',
    summary: 'Slightly wider bypass corridor avoiding high-density junctions.',
  },
];

function deterministicHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Generates 3 alternative simulated sample routes between any two Hyderabad locations.
 */
export function generateSampleRoutes(originId, destinationId, vehicleType = 'ambulance') {
  const origin = getLocationById(originId);
  const destination = getLocationById(destinationId);
  if (!origin || !destination || origin.id === destination.id) {
    return [];
  }

  const vehicle = VEHICLE_TYPE_MAP[vehicleType] || VEHICLE_TYPE_MAP.ambulance;
  const directKey = `${originId}__${destinationId}`;
  const reverseKey = `${destinationId}__${originId}`;

  let baseTemplates;
  if (CURATED_CORRIDORS[directKey]) {
    baseTemplates = CURATED_CORRIDORS[directKey];
  } else if (CURATED_CORRIDORS[reverseKey]) {
    baseTemplates = CURATED_CORRIDORS[reverseKey].map((item) => ({
      ...item,
      waypoints: [...item.waypoints].reverse(),
      corridor: item.corridor.split(' → ').reverse().join(' → '),
    }));
  } else {
    const seed = deterministicHash(directKey);
    const straightKm = haversineKm(origin.coords, destination.coords);
    const baseOffset = Math.min(0.036, Math.max(0.011, straightKm * 0.0028));
    const avgCongestion = Math.round((origin.congestionScore + destination.congestionScore) / 2);

    baseTemplates = [
      {
        name: `Primary Corridor (${origin.zone.split(' ')[0]}–${destination.zone.split(' ')[0]})`,
        corridor: `${origin.name} → Central Arterial → ${destination.name}`,
        waypoints: buildCurvedPath(origin.coords, destination.coords, baseOffset * 0.35),
        congestionLevel: avgCongestion >= 70 ? 'High' : avgCongestion >= 45 ? 'Moderate' : 'Low',
        congestionScore: Math.min(88, Math.max(28, avgCongestion - 4 + (seed % 9))),
        signals: Math.max(4, Math.round(straightKm * 1.15)),
        speedMultiplier: 1.04,
      },
      {
        name: 'Inner Ring Alternate',
        corridor: `${origin.name} → Cross-City Connector → ${destination.name}`,
        waypoints: buildCurvedPath(origin.coords, destination.coords, -baseOffset * 0.95),
        congestionLevel: avgCongestion >= 58 ? 'High' : 'Moderate',
        congestionScore: Math.min(92, Math.max(42, avgCongestion + 10 + (seed % 7))),
        signals: Math.max(6, Math.round(straightKm * 1.45)),
        speedMultiplier: 0.87,
      },
      {
        name: 'Outer Bypass Corridor',
        corridor: `${origin.name} → Wide Arterial Bypass → ${destination.name}`,
        waypoints: buildCurvedPath(origin.coords, destination.coords, baseOffset * 1.55),
        congestionLevel: 'Low',
        congestionScore: Math.max(22, Math.min(46, avgCongestion - 22 + (seed % 6))),
        signals: Math.max(3, Math.round(straightKm * 0.72)),
        speedMultiplier: 1.12,
      },
    ];
  }

  return baseTemplates.map((tpl, idx) => {
    const style = ROUTE_STYLES[idx];
    const roadKm = Number((polylineDistanceKm(tpl.waypoints) * 1.18).toFixed(1));
    const effectiveSpeed =
      vehicle.baseSpeedKmh *
      tpl.speedMultiplier *
      (1 - (tpl.congestionScore / 100) * 0.28);
    const etaMin = Math.max(5, Math.round((roadKm / Math.max(12, effectiveSpeed)) * 60));

    return {
      id: `${directKey}__${style.idSuffix}`,
      key: directKey,
      name: tpl.name,
      tag: style.tag,
      corridor: tpl.corridor,
      summary: style.summary,
      color: style.color,
      dashArray: style.dashArray,
      originId: origin.id,
      destinationId: destination.id,
      originName: origin.name,
      destinationName: destination.name,
      vehicleType,
      distanceKm: roadKm,
      durationMin: etaMin,
      congestionLevel: tpl.congestionLevel,
      congestionScore: tpl.congestionScore,
      signals: tpl.signals,
      isRecommended: idx === 0,
      waypoints: tpl.waypoints,
      simulated: true,
    };
  });
}

// Get primary route path for a demo vehicle
export function getVehicleRoute(vehicle) {
  const routes = generateSampleRoutes(vehicle.originId, vehicle.destinationId, vehicle.type);
  return routes[0] || null;
}

// Interpolate lat/lng along a polyline at progress t in [0, 1]
export function interpolatePolyline(waypoints, t) {
  if (!waypoints || waypoints.length === 0) return [17.405, 78.46];
  if (waypoints.length === 1 || t <= 0) return waypoints[0];
  if (t >= 1) return waypoints[waypoints.length - 1];

  const segLengths = [];
  let total = 0;
  for (let i = 1; i < waypoints.length; i += 1) {
    const d = haversineKm(waypoints[i - 1], waypoints[i]);
    segLengths.push(d);
    total += d;
  }

  let target = t * total;
  for (let i = 0; i < segLengths.length; i += 1) {
    if (target <= segLengths[i] || i === segLengths.length - 1) {
      const localT = segLengths[i] === 0 ? 0 : target / segLengths[i];
      const [lat1, lng1] = waypoints[i];
      const [lat2, lng2] = waypoints[i + 1];
      return [lat1 + (lat2 - lat1) * localT, lng1 + (lng2 - lng1) * localT];
    }
    target -= segLengths[i];
  }
  return waypoints[waypoints.length - 1];
}

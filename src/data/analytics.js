export const HOURLY_CONGESTION_ALL = [
  { time: '06:00', overall: 24, central: 22, west: 18, southEast: 26, responseMin: 9.2 },
  { time: '08:00', overall: 58, central: 62, west: 54, southEast: 59, responseMin: 13.4 },
  { time: '10:00', overall: 78, central: 81, west: 86, southEast: 72, responseMin: 17.8 },
  { time: '12:00', overall: 61, central: 66, west: 58, southEast: 60, responseMin: 14.1 },
  { time: '14:00', overall: 53, central: 57, west: 49, southEast: 52, responseMin: 12.6 },
  { time: '16:00', overall: 67, central: 69, west: 71, southEast: 64, responseMin: 15.2 },
  { time: '18:00', overall: 84, central: 82, west: 89, southEast: 79, responseMin: 19.1 },
  { time: '20:00', overall: 72, central: 70, west: 75, southEast: 68, responseMin: 16.0 },
  { time: '22:00', overall: 38, central: 36, west: 34, southEast: 41, responseMin: 10.4 },
];

export const VEHICLE_DISTRIBUTION = [
  { name: 'Ambulances', value: 14, share: 39, color: '#fb7185' },
  { name: 'Fire Engines', value: 9, share: 25, color: '#fbbf24' },
  { name: 'Public Buses', value: 13, share: 36, color: '#38bdf8' },
];

export const ROUTE_COMPARISON_DATA = [
  { route: 'Hussain Sagar → HITEC', primaryMin: 16, alternateMin: 21, bypassMin: 19, distanceKm: 13.4 },
  { route: 'Secunderabad → Charminar', primaryMin: 19, alternateMin: 24, bypassMin: 22, distanceKm: 10.8 },
  { route: 'Gachibowli → LB Nagar', primaryMin: 36, alternateMin: 44, bypassMin: 33, distanceKm: 27.6 },
  { route: 'LB Nagar → Hussain Sagar', primaryMin: 21, alternateMin: 27, bypassMin: 24, distanceKm: 15.2 },
  { route: 'HITEC → Gachibowli', primaryMin: 9, alternateMin: 13, bypassMin: 11, distanceKm: 5.4 },
];

export const CORRIDOR_CONGESTION = [
  { corridor: 'Charminar / Old City', score: 81, level: 'High', avgDelayMin: 8.4 },
  { corridor: 'HITEC City Spine', score: 76, level: 'High', avgDelayMin: 7.9 },
  { corridor: 'LB Nagar – Dilsukhnagar', score: 72, level: 'High', avgDelayMin: 7.1 },
  { corridor: 'Secunderabad Terminal', score: 62, level: 'Moderate', avgDelayMin: 5.3 },
  { corridor: 'Gachibowli ORR Link', score: 58, level: 'Moderate', avgDelayMin: 4.8 },
  { corridor: 'Hussain Sagar Ring', score: 54, level: 'Moderate', avgDelayMin: 4.1 },
  { corridor: 'Uppal Bypass', score: 34, level: 'Low', avgDelayMin: 2.2 },
];

export const DASHBOARD_MINI_TREND = HOURLY_CONGESTION_ALL.filter((d) =>
  ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'].includes(d.time)
);

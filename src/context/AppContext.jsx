import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { INITIAL_DEMO_VEHICLES } from '../data/vehicles';
import { generateSampleRoutes } from '../data/routes';
import { INITIAL_ACTIVITY } from '../data/activity';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shared Route Planner + Live Map state
  const [plannerOriginId, setPlannerOriginId] = useState('hussain-sagar');
  const [plannerDestinationId, setPlannerDestinationId] = useState('hitec-city');
  const [plannerVehicleType, setPlannerVehicleType] = useState('ambulance');
  const [plannedRoutes, setPlannedRoutes] = useState(() =>
    generateSampleRoutes('hussain-sagar', 'hitec-city', 'ambulance')
  );
  const [selectedRouteId, setSelectedRouteId] = useState(
    () => generateSampleRoutes('hussain-sagar', 'hitec-city', 'ambulance')[0]?.id || null
  );

  // Live map state
  const [vehicles] = useState(INITIAL_DEMO_VEHICLES);
  const [focusedVehicleId, setFocusedVehicleId] = useState(null);
  const [simulationRunning, setSimulationRunning] = useState(true);
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const [mapStyle, setMapStyle] = useState('dark'); // 'dark' | 'standard'
  const [activityLog, setActivityLog] = useState(INITIAL_ACTIVITY);

  // Toast notifications
  const [toasts, setToasts] = useState([]);
  const toastTimerRef = useRef({});

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (toastTimerRef.current[id]) {
      clearTimeout(toastTimerRef.current[id]);
      delete toastTimerRef.current[id];
    }
  }, []);

  const showToast = useCallback(
    (message, type = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      toastTimerRef.current[id] = setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const navigateTo = useCallback((page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addActivity = useCallback((entry) => {
    setActivityLog((prev) => [
      {
        id: `act-${Date.now()}`,
        timestamp: 'Just now',
        status: 'Active',
        ...entry,
      },
      ...prev.slice(0, 11),
    ]);
  }, []);

  const focusVehicleOnMap = useCallback(
    (vehicleId) => {
      setFocusedVehicleId(vehicleId);
      setActivePage('live-map');
      setMobileMenuOpen(false);
      showToast(`Focusing simulated vehicle ${vehicleId} on Live Map`, 'info');
    },
    [showToast]
  );

  const selectedRoute = useMemo(
    () => plannedRoutes.find((r) => r.id === selectedRouteId) || plannedRoutes[0] || null,
    [plannedRoutes, selectedRouteId]
  );

  const value = useMemo(
    () => ({
      activePage,
      navigateTo,
      sidebarCollapsed,
      setSidebarCollapsed,
      mobileMenuOpen,
      setMobileMenuOpen,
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
      vehicles,
      focusedVehicleId,
      setFocusedVehicleId,
      focusVehicleOnMap,
      simulationRunning,
      setSimulationRunning,
      simulationSpeed,
      setSimulationSpeed,
      mapStyle,
      setMapStyle,
      activityLog,
      addActivity,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      activePage,
      navigateTo,
      sidebarCollapsed,
      mobileMenuOpen,
      plannerOriginId,
      plannerDestinationId,
      plannerVehicleType,
      plannedRoutes,
      selectedRouteId,
      selectedRoute,
      vehicles,
      focusedVehicleId,
      focusVehicleOnMap,
      simulationRunning,
      simulationSpeed,
      mapStyle,
      activityLog,
      addActivity,
      toasts,
      showToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

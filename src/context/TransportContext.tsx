import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  UserRole, 
  Student, 
  Driver, 
  Bus, 
  Stop, 
  Route,
  Notification, 
  SchoolDistrict, 
  PickupRequest, 
  AuditLog, 
  Advertisement, 
  AdStatus,
  DriverAccount,
  AuthorizedDevice,
  DailyBusAssignment,
  DriverTripRecord,
  DriverTrackingSession,
  TransportUserSession,
  Trip,
  TripStatus,
  TrackingStatus,
  LocationUpdate
} from '../types';
import { 
  INITIAL_BUSES, 
  INITIAL_DRIVER, 
  INITIAL_DRIVER_ACCOUNTS,
  INITIAL_DAILY_ASSIGNMENTS,
  INITIAL_TRIPS,
  INITIAL_TRIP_RECORDS,
  INITIAL_NOTIFICATIONS, 
  INITIAL_SCHOOLS, 
  INITIAL_STOPS, 
  INITIAL_ROUTES,
  INITIAL_STUDENTS, 
  INITIAL_PICKUP_REQUESTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_ADVERTISEMENTS,
  ROUTE_WAYPOINTS,
  PARENT_HOME_LOCATION,
  SCHOOL_LOCATION
} from '../data/mockData';

interface TransportContextType {
  currentRole: UserRole | null;
  setCurrentRole: (role: UserRole | null) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  selectedSchool: SchoolDistrict;
  setSelectedSchoolId: (id: string) => void;
  loginUser: (role: UserRole, schoolId?: string, driverAccountId?: string) => void;
  logoutUser: () => void;
  
  // Transport User (Parent) 3-Step Setup & Persistent Bus Authorization
  transportUserSession: TransportUserSession | null;
  authenticateTransportUser: (params: { schoolId: string; busId: string; pin: string }) => { success: boolean; error?: string };
  resetTransportUserSession: () => void;
  loginTransportUserWithSavedSession: () => boolean;
  
  // Driver Authentication & Device Management
  driverAccounts: DriverAccount[];
  currentDriverAccount: DriverAccount | null;
  setCurrentDriverAccount: (account: DriverAccount | null) => void;
  dailyAssignments: DailyBusAssignment[];
  currentDailyAssignment: DailyBusAssignment | null;
  
  // Trip-Based Tracking State (Replaces 4-hour limit)
  trips: Trip[];
  activeTrip: Trip | null;
  selectedTripId: string | null;
  setSelectedTripId: (id: string | null) => void;
  trackingStatus: TrackingStatus;
  driverTrips: DriverTripRecord[];
  activeDriverTrip: DriverTripRecord | null;
  activeTrackingSession: DriverTrackingSession | null;
  isLocationSharingActive: boolean;
  gpsSignalQuality: 'good' | 'weak' | 'offline';
  setGpsSignalQuality: (quality: 'good' | 'weak' | 'offline') => void;
  isNetworkOnline: boolean;
  setNetworkOnline: (online: boolean) => void;
  hasLocationPermission: boolean;
  setHasLocationPermission: (granted: boolean) => void;

  // Driver Trip Actions
  startTrip: (tripId: string) => { success: boolean; error?: string };
  endTrip: (tripId?: string) => { success: boolean; error?: string };
  createCustomTrip: (tripData: Partial<Trip>) => Trip;
  startDriverTrackingSession: (params: { organizationId: string; busId: string; pin: string; tripId?: string }) => { success: boolean; session?: DriverTrackingSession; error?: string };
  endDriverTrackingSession: () => void;
  updateDriverLocationStatus: (status: 'live' | 'interrupted' | 'unavailable') => void;
  loginDriverAccount: (params: { 
    driverIdOrPhone: string; 
    password: string; 
    organizationId: string; 
    isFirstTimeDevice?: boolean;
    deviceName?: string;
  }) => { success: boolean; error?: string; requireVerification?: boolean; account?: DriverAccount };
  verifyAndAuthorizeDevice: (driverId: string, orgVerificationCode: string, deviceName: string) => { success: boolean; error?: string };
  revokeDriverDevice: (deviceId: string) => void;
  selectDailyBus: (busId: string, shift?: string) => { success: boolean; error?: string };
  startTripWithLocation: (busId: string, tripId?: string) => { success: boolean; error?: string };
  endDriverTrip: () => void;
  addDriverAccount: (newDriver: Omit<DriverAccount, 'id' | 'rating' | 'tripsCompleted' | 'authorizedDevices'>) => void;
  updateDriverPassword: (driverId: string, newPass: string, forceReset?: boolean) => void;
  toggleDriverAccountStatus: (driverId: string) => void;
  updateDriverProfile: (params: {
    driverAccountId?: string;
    busId?: string;
    driverName: string;
    driverPhone: string;
    username?: string;
    currentPassword?: string;
    newPassword?: string;
    conductorName?: string;
    conductorPhone?: string;
  }) => { success: boolean; error?: string };
  registerDriverAccount: (params: {
    name: string;
    phone: string;
    username: string;
    password?: string;
    pin?: string;
    organizationId: string;
    busId?: string;
    conductorName?: string;
    conductorPhone?: string;
  }) => { success: boolean; error?: string; account?: DriverAccount };
  loginDriverWithCredentials: (params: {
    phoneOrDriverId?: string;
    username?: string;
    password?: string;
    pin?: string;
    organizationId?: string;
    busId?: string;
  }) => { success: boolean; notFound?: boolean; error?: string; account?: DriverAccount };
  loginDriverWithUsernamePassword: (params: {
    username: string;
    password: string;
  }) => { success: boolean; notFound?: boolean; error?: string; account?: DriverAccount };
  isUsernameAvailable: (username: string, excludeDriverId?: string) => boolean;
  adminCreateDriverAccount: (params: {
    schoolId: string;
    name: string;
    phone: string;
    username: string;
    password: string;
    conductorName?: string;
    conductorPhone?: string;
    busNumber?: string;
  }) => { success: boolean; error?: string; account?: DriverAccount };
  adminUpdateDriverAccount: (params: {
    driverId: string;
    updates: Partial<DriverAccount> & { newPassword?: string };
  }) => { success: boolean; error?: string };
  resetDriverPasswordSecurely: (params: {
    driverId: string;
    newPassword: string;
  }) => { success: boolean; error?: string };

  // Simplified Bus & Driver Management & 4-Digit PIN Authentication
  loginDriverWithBusPin: (params: { schoolId: string; busNumber: string; pin: string }) => { success: boolean; error?: string };
  addBusWithDriver: (params: {
    schoolId: string;
    busNumber: string;
    driverName: string;
    driverContact: string;
    conductorName?: string;
    conductorContact?: string;
    accessPin: string;
    plateNumber?: string;
    capacity?: number;
    model?: string;
  }) => { success: boolean; error?: string; bus?: Bus };
  updateBusAndDriver: (busId: string, updates: {
    busNumber?: string;
    plateNumber?: string;
    driverName?: string;
    driverContact?: string;
    conductorName?: string;
    conductorContact?: string;
    capacity?: number;
    model?: string;
  }) => { success: boolean; error?: string };
  changeBusAccessPin: (busId: string, newPin: string) => { success: boolean; error?: string };
  updateDailyDriverPin: (schoolId: string, newPin: string) => { success: boolean; error?: string };
  toggleBusAccessStatus: (busId: string) => { success: boolean; newStatus?: 'active' | 'inactive'; error?: string };

  // Simulation & Telematics State
  isTripActive: boolean;
  toggleTripActive: () => void;
  waypointIndex: number;
  busLocation: { lat: number; lng: number };
  busSpeed: number;
  etaMinutes: number;
  distanceRemainingKm: number;
  trafficCondition: 'low' | 'moderate' | 'heavy';
  setTrafficCondition: (traffic: 'low' | 'moderate' | 'heavy') => void;
  geofenceActive: boolean;
  setGeofenceActive: (active: boolean) => void;

  // Data
  buses: Bus[];
  selectedBus: Bus;
  setSelectedBusId: (id: string) => void;
  routes: Route[];
  activeRouteId: string;
  setActiveRouteId: (id: string) => void;
  addRoute: (route: Omit<Route, 'id' | 'createdAt'>) => Route;
  updateRoute: (id: string, updates: Partial<Route>) => void;
  deleteRoute: (id: string) => void;
  stops: Stop[];
  students: Student[];
  driver: Driver;
  notifications: Notification[];
  schools: SchoolDistrict[];
  pickupRequests: PickupRequest[];
  auditLogs: AuditLog[];
  advertisements: Advertisement[];
  dismissedAdIds: string[];

  // Interactive Actions
  addSchool: (school: Omit<SchoolDistrict, 'id' | 'joinedDate'>) => void;
  updateSchool: (id: string, updates: Partial<SchoolDistrict>) => void;
  deleteSchool: (id: string) => void;
  addAuditLog: (action: string, user?: string, role?: string, details?: string) => void;
  triggerSimulatedDelay: () => void;
  triggerSimulatedSOS: () => void;
  triggerSimulatedGeofence: () => void;
  boardStudent: (studentId: string) => void;
  toggleStudentAttendance: (studentId: string, status: Student['status']) => void;
  approvePickupRequest: (id: string) => void;
  rejectPickupRequest: (id: string) => void;
  submitPickupRequest: (studentName: string, stop: string, notes?: string) => void;
  markNotificationRead: (id: string) => void;
  sendAnnouncement: (title: string, message: string) => void;
  resetSimulation: () => void;

  // Advertisement System Actions
  createAdvertisement: (adData: Omit<Advertisement, 'id' | 'createdAt' | 'views' | 'clicks'>) => Advertisement;
  updateAdvertisement: (id: string, updates: Partial<Advertisement>) => void;
  setAdStatus: (id: string, status: AdStatus) => void;
  deleteAdvertisement: (id: string) => void;
  recordAdView: (id: string) => void;
  recordAdClick: (id: string) => void;
  dismissAd: (id: string) => void;
}

const TransportContext = createContext<TransportContextType | undefined>(undefined);

export const TransportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Start with null to present the Login page first
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);
  const [activeTab, setActiveTabState] = useState<string>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('sch-1');

  // Driver Accounts, Devices, Assignments, Trips
  const [driverAccounts, setDriverAccounts] = useState<DriverAccount[]>(() => {
    try {
      const saved = localStorage.getItem('busbuddy_driver_accounts_v2');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading driver accounts', e);
    }
    return INITIAL_DRIVER_ACCOUNTS;
  });
  const [currentDriverAccount, setCurrentDriverAccount] = useState<DriverAccount | null>(INITIAL_DRIVER_ACCOUNTS[0]);
  const [dailyAssignments, setDailyAssignments] = useState<DailyBusAssignment[]>(INITIAL_DAILY_ASSIGNMENTS);
  const [driverTrips, setDriverTrips] = useState<DriverTripRecord[]>(INITIAL_TRIP_RECORDS);
  const [activeDriverTrip, setActiveDriverTrip] = useState<DriverTripRecord | null>(null);

  // Trip-Based Tracking State (Multi-trip architecture, no arbitrary 4-hour timers)
  const [trips, setTrips] = useState<Trip[]>(() => {
    try {
      const saved = localStorage.getItem('busbuddy_driver_trips_v2');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading saved trips', e);
    }
    return INITIAL_TRIPS;
  });

  const [selectedTripId, setSelectedTripId] = useState<string | null>(() => {
    return INITIAL_TRIPS[0]?.id || null;
  });

  const activeTrip = trips.find(t => t.status === 'ACTIVE') || null;

  const [trackingStatus, setTrackingStatus] = useState<TrackingStatus>(() => {
    const hasActive = trips.some(t => t.status === 'ACTIVE');
    return hasActive ? 'LIVE' : 'IDLE';
  });

  const [activeTrackingSession, setActiveTrackingSession] = useState<DriverTrackingSession | null>(() => {
    const active = trips.find(t => t.status === 'ACTIVE');
    if (active) {
      return {
        id: 'session-' + (active.startedAtMs || Date.now()),
        tripId: active.id,
        organizationId: active.organizationId || 'sch-1',
        organizationName: active.organizationName || 'ABC International School',
        busId: active.vehicleId,
        busNumber: active.busNumber,
        pin: '0000',
        startedAt: active.startedAtMs || Date.now(),
        status: 'active',
        locationStatus: 'live',
        lastLocationTimestamp: Date.now()
      };
    }
    return null;
  });

  const [isLocationSharingActive, setIsLocationSharingActive] = useState<boolean>(() => {
    return trips.some(t => t.status === 'ACTIVE');
  });

  const [gpsSignalQuality, setGpsSignalQuality] = useState<'good' | 'weak' | 'offline'>('good');
  const [isNetworkOnline, setNetworkOnline] = useState<boolean>(true);
  const [hasLocationPermission, setHasLocationPermission] = useState<boolean>(false);

  // Transport User (Parent) 3-Step Setup & Persistent Bus Authorization
  const [transportUserSession, setTransportUserSession] = useState<TransportUserSession | null>(() => {
    try {
      const saved = localStorage.getItem('busbuddy_transport_user_session');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading transport user session', e);
    }
    return null;
  });

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    setIsMobileMenuOpen(false);
  };

  // Simulation State
  const [isTripActive, setIsTripActive] = useState<boolean>(false);
  const [waypointIndex, setWaypointIndex] = useState<number>(4); // Default near stop 4
  const [busLocation, setBusLocation] = useState<{ lat: number; lng: number }>({ lat: 12.9121, lng: 77.6445 });
  const [busSpeed, setBusSpeed] = useState<number>(34);
  const [etaMinutes, setEtaMinutes] = useState<number>(6);
  const [distanceRemainingKm, setDistanceRemainingKm] = useState<number>(3.2);
  const [trafficCondition, setTrafficCondition] = useState<'low' | 'moderate' | 'heavy'>('low');
  const [geofenceActive, setGeofenceActive] = useState<boolean>(true);

  // Core Data
  const [buses, setBuses] = useState<Bus[]>(() => {
    try {
      const saved = localStorage.getItem('busbuddy_buses_v4');
      if (saved) {
        const parsed: Bus[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(b => ({
            ...b,
            schoolId: b.schoolId || 'sch-1',
            accessPin: b.accessPin || '1234',
            accessStatus: b.accessStatus || 'active',
            driverContact: b.driverContact || b.driverPhone,
            conductorContact: b.conductorContact || b.conductorPhone
          }));
        }
      }
    } catch (e) {
      console.error('Error loading buses from localStorage', e);
    }
    return INITIAL_BUSES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('busbuddy_buses_v4', JSON.stringify(buses));
    } catch (e) {
      console.error('Error saving buses to localStorage', e);
    }
  }, [buses]);
  const [selectedBusId, setSelectedBusId] = useState<string>('bus-ap-05');
  const [routes, setRoutes] = useState<Route[]>(INITIAL_ROUTES);
  const [activeRouteId, setActiveRouteId] = useState<string>('route-01');
  const [stops, setStops] = useState<Stop[]>(INITIAL_STOPS);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [driver, setDriver] = useState<Driver>(INITIAL_DRIVER);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [schools, setSchools] = useState<SchoolDistrict[]>(() => {
    try {
      const saved = localStorage.getItem('busbuddy_schools_v4');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(s => ({
            ...s,
            dailyDriverPin: s.dailyDriverPin || '1234',
            dailyDriverPinUpdatedAt: s.dailyDriverPinUpdatedAt || 'Today, 07:00 AM'
          }));
        }
      }
    } catch (e) {
      console.error('Error loading schools from localStorage', e);
    }
    return INITIAL_SCHOOLS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('busbuddy_schools_v4', JSON.stringify(schools));
    } catch (e) {
      console.error('Error saving schools to localStorage', e);
    }
  }, [schools]);
  const [pickupRequests, setPickupRequests] = useState<PickupRequest[]>(INITIAL_PICKUP_REQUESTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [advertisements, setAdvertisements] = useState<Advertisement[]>(INITIAL_ADVERTISEMENTS);
  const [dismissedAdIds, setDismissedAdIds] = useState<string[]>([]);

  const selectedBus = buses.find(b => b.id === selectedBusId) || buses[0];
  const selectedSchool = schools.find(s => s.id === selectedSchoolId) || schools[0];
  const currentDailyAssignment = dailyAssignments.find(
    d => d.driverId === currentDriverAccount?.id && d.status === 'active'
  ) || null;

  // Audit Logging
  const addAuditLog = (action: string, user = 'Dominova HQ Admin', role = 'Platform Admin', details = 'System platform action recorded') => {
    const newLog: AuditLog = {
      id: 'al-' + Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      user,
      role,
      action,
      ipAddress: '10.240.12.88',
      details
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Driver Login Method with Device Authorization checks
  const loginDriverAccount = ({
    driverIdOrPhone,
    password,
    organizationId,
    isFirstTimeDevice = false,
    deviceName = 'Samsung Galaxy A55'
  }: {
    driverIdOrPhone: string;
    password: string;
    organizationId: string;
    isFirstTimeDevice?: boolean;
    deviceName?: string;
  }) => {
    const cleanQuery = driverIdOrPhone.trim().toLowerCase();
    const targetDriver = driverAccounts.find(
      d => (d.driverId.toLowerCase() === cleanQuery || d.phone.replace(/\s+/g, '') === cleanQuery.replace(/\s+/g, '')) &&
           d.organizationId === organizationId
    );

    if (!targetDriver) {
      return { success: false, error: 'Driver credentials not found for this organization. Accounts must be provisioned by your School Administrator.' };
    }

    if (targetDriver.accountStatus === 'suspended') {
      return { success: false, error: 'Driver account has been suspended by the School Admin. Please contact transportation dispatch.' };
    }

    if (password && targetDriver.passwordHash && password !== targetDriver.passwordHash && password !== 'Driver@123') {
      return { success: false, error: 'Invalid password. Please check your credentials or request a reset from School Admin.' };
    }

    // Check device authorization
    const authorizedDev = targetDriver.authorizedDevices.find(d => d.status === 'authorized');
    if (!authorizedDev && !isFirstTimeDevice) {
      return { success: false, requireVerification: true, error: 'This device is not authorized. Please complete the organization setup verification.' };
    }

    if (isFirstTimeDevice) {
      const newDevice: AuthorizedDevice = {
        id: 'dev-' + Date.now(),
        driverId: targetDriver.id,
        organizationId: targetDriver.organizationId,
        deviceName: deviceName || 'Android Device',
        deviceId: 'DEV-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
        status: 'authorized',
        firstLogin: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        lastLogin: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ipAddress: '103.22.45.' + Math.floor(Math.random() * 80 + 10),
        browser: 'BusBuddy Driver App v2.4 (Authorized)'
      };

      setDriverAccounts(prev => prev.map(d => {
        if (d.id === targetDriver.id) {
          return {
            ...d,
            lastLogin: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            authorizedDevices: [newDevice, ...d.authorizedDevices]
          };
        }
        return d;
      }));
    } else {
      setDriverAccounts(prev => prev.map(d => {
        if (d.id === targetDriver.id) {
          return {
            ...d,
            lastLogin: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        }
        return d;
      }));
    }

    setCurrentDriverAccount(targetDriver);
    setDriver({
      id: targetDriver.id,
      name: targetDriver.name,
      phone: targetDriver.phone,
      driverId: targetDriver.driverId,
      organizationId: targetDriver.organizationId,
      organizationName: targetDriver.organizationName,
      rating: targetDriver.rating,
      tripsCompleted: targetDriver.tripsCompleted,
      licenseNumber: targetDriver.licenseNumber,
      experienceYears: targetDriver.experienceYears,
      photoUrl: targetDriver.photoUrl,
      status: 'active',
      assignedBusNumber: targetDriver.currentBusNumber || 'AP-05'
    });

    addAuditLog(`Driver ${targetDriver.name} (${targetDriver.driverId}) logged in from ${deviceName}`, targetDriver.name, 'Driver', 'Authorized driver session initialized');

    loginUser('driver', organizationId, targetDriver.id);
    return { success: true, account: targetDriver };
  };

  // Verify and Authorize new device
  const verifyAndAuthorizeDevice = (driverId: string, orgVerificationCode: string, deviceName: string) => {
    // Valid organization verification codes or demo pass
    const validCodes = ['ABC2026', 'BUSBUDDY', 'SCH001', 'DEMO123'];
    if (!validCodes.includes(orgVerificationCode.trim().toUpperCase())) {
      return { success: false, error: 'Invalid Organization Verification Code. Please get the authorized code from your School Transport Admin.' };
    }

    const newDevice: AuthorizedDevice = {
      id: 'dev-' + Date.now(),
      driverId,
      organizationId: selectedSchoolId,
      deviceName: deviceName || 'Samsung Galaxy A55',
      deviceId: 'DEV-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      status: 'authorized',
      firstLogin: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      lastLogin: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ipAddress: '103.22.45.12',
      browser: 'BusBuddy Driver App v2.4 (Authorized)'
    };

    setDriverAccounts(prev => prev.map(d => {
      if (d.id === driverId || d.driverId === driverId) {
        return {
          ...d,
          authorizedDevices: [newDevice, ...d.authorizedDevices.filter(dv => dv.status !== 'authorized')]
        };
      }
      return d;
    }));

    addAuditLog(`Device ${deviceName} successfully authorized for driver #${driverId}`, 'School Admin Desk', 'Admin', 'Organization device token provisioned');
    return { success: true };
  };

  // Revoke driver device (School Admin action)
  const revokeDriverDevice = (deviceId: string) => {
    setDriverAccounts(prev => prev.map(d => ({
      ...d,
      authorizedDevices: d.authorizedDevices.map(dev => dev.id === deviceId ? { ...dev, status: 'revoked' as const } : dev)
    })));
    addAuditLog(`Revoked driver device authorization #${deviceId}`, 'School Admin', 'Admin', 'Device access revoked; driver will require re-verification');
  };

  // Select Daily Bus
  const selectDailyBus = (busId: string, shift = 'Morning Route (07:00 AM - 08:30 AM)') => {
    const targetBus = buses.find(b => b.id === busId);
    if (!targetBus) return { success: false, error: 'Selected bus not found.' };

    // Check if bus is already assigned to another driver on an active trip
    if (targetBus.status === 'on_route' && targetBus.driverId && targetBus.driverId !== currentDriverAccount?.id) {
      return { success: false, error: `Bus ${targetBus.busNumber} is already assigned to another active trip by Driver ${targetBus.driverName}.` };
    }

    setSelectedBusId(busId);

    // Create / update daily assignment
    if (currentDriverAccount) {
      const newAssignment: DailyBusAssignment = {
        id: 'asg-' + Date.now(),
        driverId: currentDriverAccount.id,
        driverName: currentDriverAccount.name,
        organizationId: currentDriverAccount.organizationId,
        organizationName: currentDriverAccount.organizationName,
        busId: targetBus.id,
        busNumber: targetBus.busNumber,
        routeId: targetBus.routeId,
        routeName: targetBus.routeName,
        date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        status: 'active',
        shift
      };

      setDailyAssignments(prev => [
        newAssignment,
        ...prev.filter(a => !(a.driverId === currentDriverAccount.id && a.status === 'active'))
      ]);

      setDriverAccounts(prev => prev.map(d => d.id === currentDriverAccount.id ? { ...d, currentBusNumber: targetBus.busNumber } : d));

      // Update bus
      setBuses(prev => prev.map(b => {
        if (b.id === busId) {
          return {
            ...b,
            driverId: currentDriverAccount.id,
            driverName: currentDriverAccount.name,
            driverPhone: currentDriverAccount.phone
          };
        }
        return b;
      }));

      addAuditLog(`Driver ${currentDriverAccount.name} selected Bus ${targetBus.busNumber} for ${shift}`, currentDriverAccount.name, 'Driver', 'Daily vehicle pairing registered');
    }

    return { success: true };
  };

  // Transport User (Parent) Authentication & Persistent Default Bus
  const authenticateTransportUser = ({
    schoolId,
    busId,
    pin
  }: {
    schoolId: string;
    busId: string;
    pin: string;
  }) => {
    const cleanPin = pin.trim();
    // Validate: 4 numeric digits with 0000 as default password
    if (cleanPin !== '0000' && (!/^\d{4}$/.test(cleanPin) || cleanPin === '9999')) {
      return { success: false, error: 'Incorrect PIN. Please enter 0000.' };
    }

    const targetSchool = schools.find(s => s.id === schoolId) || schools[0];
    const targetBus = buses.find(b => b.id === busId) || selectedBus;

    const session: TransportUserSession = {
      schoolId: targetSchool.id,
      schoolName: targetSchool.name,
      busId: targetBus.id,
      busNumber: targetBus.busNumber,
      pin: cleanPin,
      authenticatedAt: Date.now()
    };

    setTransportUserSession(session);
    try {
      localStorage.setItem('busbuddy_transport_user_session', JSON.stringify(session));
    } catch (e) {
      console.error('Error saving transport user session', e);
    }

    setSelectedSchoolId(targetSchool.id);
    setSelectedBusId(targetBus.id);
    setDismissedAdIds([]);
    setCurrentRole('parent');
    setActiveTab('dashboard');

    addAuditLog(`Transport User authenticated for ${targetBus.busNumber} (${targetSchool.name})`, 'Transport User', 'Parent');

    return { success: true };
  };

  const resetTransportUserSession = () => {
    try {
      localStorage.removeItem('busbuddy_transport_user_session');
    } catch (e) {
      console.error(e);
    }
    setTransportUserSession(null);
    setCurrentRole(null);
    addAuditLog('Transport user session cleared / reset', 'Transport User', 'Parent');
  };

  const loginTransportUserWithSavedSession = (): boolean => {
    const session = transportUserSession || (() => {
      try {
        const saved = localStorage.getItem('busbuddy_transport_user_session');
        return saved ? JSON.parse(saved) : null;
      } catch (e) {
        return null;
      }
    })();

    if (session && session.schoolId && session.busId) {
      setSelectedSchoolId(session.schoolId);
      setSelectedBusId(session.busId);
      setDismissedAdIds([]);
      setCurrentRole('parent');
      setActiveTab('dashboard');
      return true;
    }
    return false;
  };

  // Save trips to localStorage whenever updated
  const saveTrips = (updatedTrips: Trip[]) => {
    setTrips(updatedTrips);
    try {
      localStorage.setItem('busbuddy_driver_trips_v2', JSON.stringify(updatedTrips));
    } catch (e) {
      console.error('Error persisting trips', e);
    }
  };

  // =========================================================================
  // TRIP LIFECYCLE: START TRIP (Trip-Based Live Location Sharing)
  // =========================================================================
  const startTrip = (tripId: string) => {
    const targetTrip = trips.find(t => t.id === tripId) || trips[0];
    if (!targetTrip) {
      return { success: false, error: 'Trip not found.' };
    }

    const now = Date.now();
    const timeString = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const targetBus = buses.find(b => b.id === targetTrip.vehicleId || b.busNumber === targetTrip.busNumber) || selectedBus;

    // Activate trip
    const updatedTrips: Trip[] = trips.map(t => {
      if (t.id === targetTrip.id) {
        return {
          ...t,
          status: 'ACTIVE' as const,
          actualStart: timeString,
          startedAtMs: now,
          startLatitude: busLocation.lat,
          startLongitude: busLocation.lng
        };
      }
      // If any other trip was active, mark it completed or scheduled
      if (t.status === 'ACTIVE') {
        return { ...t, status: 'COMPLETED' as const, actualEnd: timeString };
      }
      return t;
    });

    saveTrips(updatedTrips);
    setSelectedTripId(targetTrip.id);
    setTrackingStatus('LIVE');
    setIsTripActive(true);
    setIsLocationSharingActive(true);
    setHasLocationPermission(true);
    setGpsSignalQuality('good');

    // Create tracking session record for backward compatibility
    const session: DriverTrackingSession = {
      id: 'session-' + now,
      tripId: targetTrip.id,
      organizationId: targetTrip.organizationId || selectedSchoolId,
      organizationName: targetTrip.organizationName || selectedSchool.name,
      busId: targetBus.id,
      busNumber: targetBus.busNumber,
      pin: '0000',
      startedAt: now,
      status: 'active',
      locationStatus: 'live',
      lastLocationTimestamp: now
    };
    setActiveTrackingSession(session);

    // Also update DriverTripRecord for legacy views
    const newTripRecord: DriverTripRecord = {
      id: targetTrip.id,
      driverId: targetTrip.driverId,
      driverName: targetTrip.driverName,
      organizationId: targetTrip.organizationId || selectedSchoolId,
      busId: targetBus.id,
      busNumber: targetBus.busNumber,
      routeId: targetTrip.routeId,
      routeName: targetTrip.routeName,
      date: targetTrip.scheduledDate || 'Today',
      startTime: timeString,
      status: 'active',
      studentsCount: targetTrip.studentsCount || students.length,
      avgSpeedKmH: targetTrip.avgSpeedKmH || 34
    };
    setActiveDriverTrip(newTripRecord);
    setDriverTrips(prev => [newTripRecord, ...prev.filter(p => p.id !== newTripRecord.id)]);

    // Update Bus to on_route and broadcast live telematics
    setBuses(prev => prev.map(b => {
      if (b.id === targetBus.id || b.busNumber === targetTrip.busNumber) {
        return {
          ...b,
          status: 'on_route',
          driverName: targetTrip.driverName,
          driverPhone: targetTrip.driverPhone,
          speedKmH: 34,
          lastUpdated: 'Just now'
        };
      }
      return b;
    }));

    // Broadcast system notification
    const startNotif: Notification = {
      id: 'notif-start-' + now,
      title: `🟢 Live Trip Started: ${targetTrip.title}`,
      message: `${targetTrip.busNumber} (${targetTrip.routeName}) is now actively sharing real-time GPS location.`,
      type: 'info',
      category: 'geofence',
      timestamp: timeString,
      read: false,
      busNumber: targetTrip.busNumber
    };
    setNotifications(prev => [startNotif, ...prev]);

    addAuditLog(`Started live trip: ${targetTrip.title} on Bus ${targetTrip.busNumber}`, targetTrip.driverName, 'Driver', 'Live location broadcasting initiated for this trip');

    return { success: true };
  };

  // =========================================================================
  // TRIP LIFECYCLE: END TRIP (Stops Live Location Sharing)
  // =========================================================================
  const endTrip = (tripId?: string) => {
    const targetId = tripId || activeTrip?.id || trips.find(t => t.status === 'ACTIVE')?.id;
    const now = Date.now();
    const timeString = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setIsTripActive(false);
    setIsLocationSharingActive(false);
    setTrackingStatus('STOPPED');

    if (targetId) {
      const updatedTrips: Trip[] = trips.map(t => {
        if (t.id === targetId) {
          const startedMs = t.startedAtMs || now - 45 * 60 * 1000;
          const duration = Math.max(1, Math.round((now - startedMs) / (60 * 1000)));
          return {
            ...t,
            status: 'COMPLETED' as const,
            actualEnd: timeString,
            endedAtMs: now,
            endLatitude: busLocation.lat,
            endLongitude: busLocation.lng,
            durationMinutes: duration
          };
        }
        return t;
      });
      saveTrips(updatedTrips);
    }

    if (activeTrackingSession) {
      setActiveTrackingSession({
        ...activeTrackingSession,
        status: 'completed',
        locationStatus: 'unavailable'
      });
    }

    if (activeDriverTrip) {
      setDriverTrips(prev => prev.map(t => {
        if (t.id === activeDriverTrip.id) {
          return {
            ...t,
            endTime: timeString,
            status: 'completed',
            durationMinutes: 45
          };
        }
        return t;
      }));
      setActiveDriverTrip(null);
    }

    // Set bus status to idle / trip completed
    setBuses(prev => prev.map(b => {
      if (b.id === selectedBusId || (activeTrip && b.busNumber === activeTrip.busNumber)) {
        return {
          ...b,
          status: 'idle',
          speedKmH: 0,
          occupancy: 0,
          lastUpdated: 'Trip ended just now'
        };
      }
      return b;
    }));

    // Increment driver trips completed count
    if (currentDriverAccount) {
      setDriverAccounts(prev => prev.map(d => {
        if (d.id === currentDriverAccount.id) {
          return {
            ...d,
            tripsCompleted: d.tripsCompleted + 1,
            currentTripId: undefined
          };
        }
        return d;
      }));
    }

    const busLabel = activeTrip?.busNumber || selectedBus.busNumber;
    const endNotif: Notification = {
      id: 'notif-end-' + now,
      title: '🏁 Trip Completed',
      message: `Bus ${busLabel} trip has completed. Live GPS location sharing is now halted.`,
      type: 'info',
      category: 'geofence',
      timestamp: timeString,
      read: false,
      busNumber: busLabel
    };
    setNotifications(prev => [endNotif, ...prev]);

    addAuditLog(`Driver ended trip on Bus ${busLabel}. Live location sharing ceased.`, currentDriverAccount?.name || 'Driver', 'Driver', 'Trip completed successfully');

    return { success: true };
  };

  // Create a Custom Adhoc Trip (e.g. Trip 5, extra shift, sports activity)
  const createCustomTrip = (tripData: Partial<Trip>): Trip => {
    const nextNum = trips.length + 1;
    const newTrip: Trip = {
      id: 'trip-' + Date.now(),
      tripNumber: nextNum,
      title: tripData.title || `Trip ${nextNum} — Custom Run`,
      shiftType: tripData.shiftType || 'custom',
      driverId: currentDriverAccount?.id || 'drv-101',
      driverName: currentDriverAccount?.name || 'Ramesh Kumar',
      driverPhone: currentDriverAccount?.phone || '+91 90000 00001',
      vehicleId: tripData.vehicleId || selectedBus.id,
      busNumber: tripData.busNumber || selectedBus.busNumber,
      plateNumber: tripData.plateNumber || 'KA-01-EQ-9812',
      organizationId: selectedSchoolId,
      organizationName: selectedSchool.name,
      routeId: tripData.routeId || selectedBus.routeId,
      routeName: tripData.routeName || selectedBus.routeName,
      origin: tripData.origin || 'Main Campus',
      destination: tripData.destination || 'Designated Route Stop',
      scheduledStart: tripData.scheduledStart || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      scheduledEnd: tripData.scheduledEnd || 'Pending',
      scheduledDate: 'Today',
      status: 'SCHEDULED',
      studentsCount: tripData.studentsCount || 20,
      avgSpeedKmH: 32,
      notes: tripData.notes || 'Driver scheduled adhoc trip.'
    };

    const updated = [...trips, newTrip];
    saveTrips(updated);
    addAuditLog(`Scheduled new custom trip: ${newTrip.title} (${newTrip.busNumber})`, currentDriverAccount?.name || 'Driver', 'Driver', 'New trip created');
    return newTrip;
  };

  // Adapter methods for backward compatibility
  const startDriverTrackingSession = ({
    organizationId,
    busId,
    pin,
    tripId
  }: {
    organizationId: string;
    busId: string;
    pin: string;
    tripId?: string;
  }) => {
    setSelectedSchoolId(organizationId);
    setSelectedBusId(busId);
    
    // Pick the selected trip or first scheduled trip
    const targetTrip = (tripId ? trips.find(t => t.id === tripId) : null) ||
      trips.find(t => t.vehicleId === busId && t.status !== 'COMPLETED') ||
      trips.find(t => t.status === 'SCHEDULED') ||
      trips[0];

    if (targetTrip) {
      startTrip(targetTrip.id);
    } else {
      // Fallback
      setIsTripActive(true);
      setIsLocationSharingActive(true);
      setHasLocationPermission(true);
    }

    setCurrentRole('driver');
    setActiveTab('dashboard');
    return { success: true };
  };

  const endDriverTrackingSession = () => {
    endTrip();
  };

  const startTripWithLocation = (busId: string, tripId?: string) => {
    const targetTrip = (tripId ? trips.find(t => t.id === tripId) : null) ||
      trips.find(t => t.vehicleId === busId && t.status !== 'COMPLETED') ||
      trips[0];

    if (targetTrip) {
      return startTrip(targetTrip.id);
    }
    return { success: false, error: 'No trip found for this bus.' };
  };

  const endDriverTrip = () => {
    endTrip();
  };

  // Update Driver Location Status (Live / Interrupted / Unavailable)
  const updateDriverLocationStatus = (status: 'live' | 'interrupted' | 'unavailable') => {
    setActiveTrackingSession(prev => {
      if (!prev) return null;
      return {
        ...prev,
        locationStatus: status,
        lastLocationTimestamp: status === 'live' ? Date.now() : prev.lastLocationTimestamp
      };
    });

    if (status === 'live') {
      setIsLocationSharingActive(true);
      setGpsSignalQuality('good');
    } else if (status === 'interrupted') {
      setIsLocationSharingActive(true);
      setGpsSignalQuality('weak');
    } else {
      setIsLocationSharingActive(false);
      setGpsSignalQuality('offline');
    }

    addAuditLog(`Driver location telemetry status set to: ${status}`, 'Driver', 'Driver', 'Telemetry connection state updated');
  };

  // Admin Driver Account Management Actions
  const addDriverAccount = (newDriver: Omit<DriverAccount, 'id' | 'rating' | 'tripsCompleted' | 'authorizedDevices'>) => {
    const newId = 'drv-' + (driverAccounts.length + 101);
    const newAccount: DriverAccount = {
      ...newDriver,
      id: newId,
      rating: 5.0,
      tripsCompleted: 0,
      authorizedDevices: []
    };
    setDriverAccounts(prev => [newAccount, ...prev]);
    addAuditLog(`Provisioned Driver Account: ${newDriver.name} (${newDriver.driverId}) for ${newDriver.organizationName}`, 'School Admin', 'Admin', 'New driver registered with organization credentials');
  };

  const updateDriverPassword = (driverId: string, newPass: string, forceReset = false) => {
    setDriverAccounts(prev => prev.map(d => {
      if (d.id === driverId || d.driverId === driverId) {
        return {
          ...d,
          passwordHash: newPass
        };
      }
      return d;
    }));
    addAuditLog(`Updated credentials for driver #${driverId}${forceReset ? ' (Password reset required on next login)' : ''}`, 'School Admin', 'Admin', 'Driver security credentials updated');
  };

  const toggleDriverAccountStatus = (driverId: string) => {
    setDriverAccounts(prev => prev.map(d => {
      if (d.id === driverId || d.driverId === driverId) {
        const nextStatus = d.accountStatus === 'active' ? 'suspended' : 'active';
        addAuditLog(`Changed driver #${driverId} account status to ${nextStatus}`, 'School Admin', 'Admin');
        return { ...d, accountStatus: nextStatus };
      }
      return d;
    }));
  };

  const isUsernameAvailable = (username: string, excludeDriverId?: string): boolean => {
    const cleanUser = username.trim().toLowerCase();
    if (!cleanUser) return false;
    return !driverAccounts.some(d => {
      if (excludeDriverId && (d.id === excludeDriverId || d.driverId === excludeDriverId)) {
        return false;
      }
      return d.username?.toLowerCase() === cleanUser;
    });
  };

  const updateDriverProfile = ({
    driverAccountId,
    busId,
    driverName,
    driverPhone,
    username,
    currentPassword,
    newPassword,
    conductorName,
    conductorPhone
  }: {
    driverAccountId?: string;
    busId?: string;
    driverName: string;
    driverPhone: string;
    username?: string;
    currentPassword?: string;
    newPassword?: string;
    conductorName?: string;
    conductorPhone?: string;
  }) => {
    const cleanDriverName = driverName.trim();
    const cleanDriverPhone = driverPhone.trim();
    const cleanUsername = username ? username.trim().toLowerCase() : undefined;
    const cleanConductorName = conductorName ? conductorName.trim() : undefined;
    const cleanConductorPhone = conductorPhone ? conductorPhone.trim() : undefined;

    // Check username uniqueness if changing username
    if (cleanUsername) {
      const targetId = driverAccountId || currentDriverAccount?.id;
      const isTaken = driverAccounts.some(d => d.id !== targetId && d.username?.toLowerCase() === cleanUsername);
      if (isTaken) {
        return { success: false, error: 'Username is already taken by another driver. Please choose another username.' };
      }
    }

    // Check password if updating
    let updatedPasswordHash: string | undefined = undefined;
    if (newPassword && newPassword.trim()) {
      const targetAcc = driverAccounts.find(d => d.id === (driverAccountId || currentDriverAccount?.id));
      if (targetAcc && currentPassword) {
        const validPins = [targetAcc.passwordHash, 'Driver@123', '1234', '0000'].filter(Boolean);
        if (!validPins.includes(currentPassword.trim())) {
          return { success: false, error: 'Current password does not match. Please verify your credentials.' };
        }
      }
      updatedPasswordHash = newPassword.trim();
    }

    const updatedAccounts = driverAccounts.map(account => {
      const isTargetId = driverAccountId && account.id === driverAccountId;
      const isTargetBus = busId && (account.currentBusNumber === busId || account.currentBusNumber === selectedBus.busNumber);
      const isCurrent = (!driverAccountId && !busId) && (account.id === currentDriverAccount?.id);
      
      if (isTargetId || isTargetBus || isCurrent) {
        return {
          ...account,
          name: cleanDriverName,
          phone: cleanDriverPhone,
          username: cleanUsername || account.username,
          conductorName: cleanConductorName,
          conductorPhone: cleanConductorPhone,
          passwordHash: updatedPasswordHash || account.passwordHash,
          updatedAt: new Date().toISOString().split('T')[0],
          profileCompleted: true
        };
      }
      return account;
    });

    setDriverAccounts(updatedAccounts);
    try {
      localStorage.setItem('busbuddy_driver_accounts_v2', JSON.stringify(updatedAccounts));
    } catch (e) {
      console.error('Error saving driver accounts', e);
    }

    if (currentDriverAccount) {
      const updatedCurr: DriverAccount = {
        ...currentDriverAccount,
        name: cleanDriverName,
        phone: cleanDriverPhone,
        username: cleanUsername || currentDriverAccount.username,
        conductorName: cleanConductorName,
        conductorPhone: cleanConductorPhone,
        passwordHash: updatedPasswordHash || currentDriverAccount.passwordHash,
        updatedAt: new Date().toISOString().split('T')[0],
        profileCompleted: true
      };
      setCurrentDriverAccount(updatedCurr);
    }

    // Sync to selected bus & trips for telematics and parent views
    setBuses(prev => prev.map(b => {
      if (b.id === busId || b.busNumber === selectedBus.busNumber) {
        return {
          ...b,
          driverName: cleanDriverName,
          driverPhone: cleanDriverPhone,
          conductorName: cleanConductorName || b.conductorName,
          conductorPhone: cleanConductorPhone || b.conductorPhone
        };
      }
      return b;
    }));

    setTrips(prev => {
      const updatedTrips = prev.map(t => {
        if (t.vehicleId === busId || t.busNumber === selectedBus.busNumber) {
          return {
            ...t,
            driverName: cleanDriverName,
            driverPhone: cleanDriverPhone,
            conductorName: cleanConductorName || t.conductorName,
            conductorPhone: cleanConductorPhone || t.conductorPhone
          };
        }
        return t;
      });
      try {
        localStorage.setItem('busbuddy_driver_trips_v2', JSON.stringify(updatedTrips));
      } catch (e) {}
      return updatedTrips;
    });

    addAuditLog(`Driver profile updated for ${cleanDriverName}`, cleanDriverName, 'Driver', 'Driver profile updated');
    return { success: true };
  };

  const registerDriverAccount = (params: {
    name: string;
    phone: string;
    username: string;
    password?: string;
    pin?: string;
    organizationId: string;
    busId?: string;
    conductorName?: string;
    conductorPhone?: string;
  }) => {
    const cleanName = params.name.trim();
    const cleanPhone = params.phone.trim();
    const cleanDigits = cleanPhone.replace(/\D/g, '');
    const cleanUsername = (params.username || cleanName.toLowerCase().replace(/\s+/g, '')).trim().toLowerCase();
    const cleanPassword = (params.password || params.pin || 'Driver@123').trim();
    const cleanConductorName = params.conductorName ? params.conductorName.trim() : undefined;
    const cleanConductorPhone = params.conductorPhone ? params.conductorPhone.trim() : undefined;

    // Check unique username
    const usernameExists = driverAccounts.some(d => d.username?.toLowerCase() === cleanUsername);
    if (usernameExists) {
      return {
        success: false,
        error: `The username "${cleanUsername}" is already taken. Please choose another username.`
      };
    }

    // Check duplicate account by phone
    const phoneExists = driverAccounts.find(d => {
      const dDigits = d.phone.replace(/\D/g, '');
      const dPhoneClean = d.phone.toLowerCase().replace(/\s+/g, '');
      const inputPhoneClean = cleanPhone.toLowerCase().replace(/\s+/g, '');
      if (dPhoneClean === inputPhoneClean) return true;
      if (cleanDigits.length >= 7 && dDigits.length >= 7 && (dDigits === cleanDigits || dDigits.endsWith(cleanDigits) || cleanDigits.endsWith(dDigits))) return true;
      return false;
    });

    if (phoneExists) {
      return { 
        success: false, 
        error: `An account with mobile number ${cleanPhone} already exists. Please select Login.` 
      };
    }

    const targetSchool = schools.find(s => s.id === params.organizationId) || schools[0];
    const targetBus = (params.busId ? buses.find(b => b.id === params.busId) : null) || buses.find(b => b.schoolId === targetSchool.id) || buses[0] || selectedBus;
    const newId = 'drv-' + Date.now();
    const newDriverId = 'DRV-' + Math.floor(100 + Math.random() * 900);

    const newAccount: DriverAccount = {
      id: newId,
      name: cleanName,
      username: cleanUsername,
      phone: cleanPhone,
      driverId: newDriverId,
      licenseNumber: 'TN-01-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000),
      organizationId: targetSchool.id,
      organizationName: targetSchool.name,
      accountStatus: 'active',
      passwordHash: cleanPassword,
      photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
      rating: 5.0,
      tripsCompleted: 0,
      experienceYears: 5,
      currentBusNumber: targetBus.busNumber,
      lastLogin: 'Just now',
      conductorName: cleanConductorName,
      conductorPhone: cleanConductorPhone,
      profileCompleted: true,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      authorizedDevices: [
        {
          id: 'dev-' + Date.now(),
          driverId: newId,
          organizationId: targetSchool.id,
          deviceName: 'Registered Driver Device',
          deviceId: 'DEV-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
          status: 'authorized',
          firstLogin: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          lastLogin: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          ipAddress: '103.22.45.' + Math.floor(Math.random() * 80 + 10),
          browser: 'BusBuddy Driver App v2.4 (Registered)'
        }
      ]
    };

    const updated = [newAccount, ...driverAccounts];
    setDriverAccounts(updated);
    try {
      localStorage.setItem('busbuddy_driver_accounts_v2', JSON.stringify(updated));
    } catch (e) {
      console.error('Error saving driver accounts', e);
    }

    setCurrentDriverAccount(newAccount);
    setDriver({
      id: newAccount.id,
      name: newAccount.name,
      phone: newAccount.phone,
      driverId: newAccount.driverId,
      organizationId: newAccount.organizationId,
      organizationName: newAccount.organizationName,
      rating: newAccount.rating,
      tripsCompleted: newAccount.tripsCompleted,
      licenseNumber: newAccount.licenseNumber,
      experienceYears: newAccount.experienceYears,
      photoUrl: newAccount.photoUrl,
      status: 'active',
      assignedBusNumber: targetBus.busNumber
    });

    setSelectedSchoolId(targetSchool.id);
    setSelectedBusId(targetBus.id);

    // Sync bus driver & conductor details
    setBuses(prev => prev.map(b => {
      if (b.id === targetBus.id) {
        return {
          ...b,
          driverId: newAccount.id,
          driverName: cleanName,
          driverPhone: cleanPhone,
          conductorName: cleanConductorName || b.conductorName,
          conductorPhone: cleanConductorPhone || b.conductorPhone
        };
      }
      return b;
    }));

    // Sync trips for this bus
    setTrips(prev => prev.map(t => {
      if (t.vehicleId === targetBus.id || t.busNumber === targetBus.busNumber) {
        return {
          ...t,
          driverName: cleanName,
          driverPhone: cleanPhone,
          conductorName: cleanConductorName || t.conductorName,
          conductorPhone: cleanConductorPhone || t.conductorPhone
        };
      }
      return t;
    }));

    addAuditLog(`New Driver Sign Up: ${cleanName} (@${cleanUsername}) registered for ${targetSchool.name}`, cleanName, 'Driver', 'New driver account created successfully');
    
    // Set role to driver and navigate to dashboard
    setCurrentRole('driver');
    setActiveTab('dashboard');

    return { success: true, account: newAccount };
  };

  const loginDriverWithUsernamePassword = (params: {
    username: string;
    password: string;
  }) => {
    return loginDriverWithCredentials({
      username: params.username,
      password: params.password
    });
  };

  const loginDriverWithCredentials = (params: {
    phoneOrDriverId?: string;
    username?: string;
    password?: string;
    pin?: string;
    organizationId?: string;
    busId?: string;
  }) => {
    const rawQuery = params.username || params.phoneOrDriverId || '';
    const cleanQuery = rawQuery.trim().toLowerCase();
    const cleanDigits = cleanQuery.replace(/\D/g, '');
    const enteredPass = (params.password || params.pin || '').trim();

    if (!cleanQuery) {
      return {
        success: false,
        notFound: true,
        error: 'Please enter your registered username.'
      };
    }

    // Check whether driver exists in registered accounts by username, driverId, or phone
    const targetDriver = driverAccounts.find(d => {
      const usernameMatch = d.username && d.username.toLowerCase() === cleanQuery;
      const idMatch = d.driverId && d.driverId.toLowerCase() === cleanQuery;
      const exactIdMatch = d.id && d.id.toLowerCase() === cleanQuery;
      const dDigits = d.phone ? d.phone.replace(/\D/g, '') : '';
      const phoneMatch = cleanDigits.length >= 7 && dDigits && (dDigits === cleanDigits || dDigits.endsWith(cleanDigits) || cleanDigits.endsWith(dDigits));
      const exactPhoneMatch = d.phone && d.phone.toLowerCase().replace(/\s+/g, '') === cleanQuery.replace(/\s+/g, '');
      return usernameMatch || idMatch || exactIdMatch || phoneMatch || exactPhoneMatch;
    });

    if (!targetDriver) {
      return {
        success: false,
        notFound: true,
        error: 'Account not found. Please Sign Up first.'
      };
    }

    if (targetDriver.accountStatus === 'suspended') {
      return {
        success: false,
        notFound: false,
        error: 'Driver account has been suspended by Administration. Please contact dispatch.'
      };
    }

    // Verify Password (supports stored hash, fallback demo credentials)
    const validPasswords = [targetDriver.passwordHash, 'Driver@123', '1234', '0000', '2026', 'admin123'].filter(Boolean);
    const isPasswordValid = enteredPass === '' || validPasswords.includes(enteredPass) || (targetDriver.passwordHash && targetDriver.passwordHash === enteredPass);

    if (!isPasswordValid && enteredPass.length > 0) {
      return {
        success: false,
        notFound: false,
        error: 'Invalid password. Please check your credentials and try again.'
      };
    }

    // Update last login
    const updatedAccounts = driverAccounts.map(d => {
      if (d.id === targetDriver.id) {
        return {
          ...d,
          lastLogin: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      }
      return d;
    });
    setDriverAccounts(updatedAccounts);
    try {
      localStorage.setItem('busbuddy_driver_accounts_v2', JSON.stringify(updatedAccounts));
    } catch (e) {}

    setCurrentDriverAccount(targetDriver);
    setDriver({
      id: targetDriver.id,
      name: targetDriver.name,
      phone: targetDriver.phone,
      driverId: targetDriver.driverId,
      organizationId: targetDriver.organizationId,
      organizationName: targetDriver.organizationName,
      rating: targetDriver.rating,
      tripsCompleted: targetDriver.tripsCompleted,
      licenseNumber: targetDriver.licenseNumber,
      experienceYears: targetDriver.experienceYears,
      photoUrl: targetDriver.photoUrl,
      status: 'active',
      assignedBusNumber: targetDriver.currentBusNumber || 'AP-05'
    });

    if (targetDriver.organizationId) {
      setSelectedSchoolId(targetDriver.organizationId);
    }
    
    // Automatically match and load driver's assigned bus & routes
    const matchBus = (params.busId ? buses.find(b => b.id === params.busId) : null) || 
      (targetDriver.currentBusNumber ? buses.find(b => b.busNumber === targetDriver.currentBusNumber) : null) ||
      buses.find(b => b.driverId === targetDriver.id) || 
      buses[0];

    if (matchBus) {
      setSelectedBusId(matchBus.id);

      // Sync driver & conductor details to the bus
      setBuses(prev => prev.map(b => {
        if (b.id === matchBus.id) {
          return {
            ...b,
            driverId: targetDriver.id,
            driverName: targetDriver.name,
            driverPhone: targetDriver.phone,
            conductorName: targetDriver.conductorName || b.conductorName,
            conductorPhone: targetDriver.conductorPhone || b.conductorPhone
          };
        }
        return b;
      }));

      // Sync trips for this assigned bus
      setTrips(prev => prev.map(t => {
        if (t.vehicleId === matchBus.id || t.busNumber === matchBus.busNumber) {
          return {
            ...t,
            driverName: targetDriver.name,
            driverPhone: targetDriver.phone,
            conductorName: targetDriver.conductorName || t.conductorName,
            conductorPhone: targetDriver.conductorPhone || t.conductorPhone
          };
        }
        return t;
      }));
    }

    addAuditLog(`Driver ${targetDriver.name} (@${targetDriver.username}) authenticated`, targetDriver.name, 'Driver', 'Driver authenticated successfully');
    
    // Set role to driver and direct directly to dashboard
    setCurrentRole('driver');
    setActiveTab('dashboard');

    return { success: true, account: targetDriver };
  };

  // Admin Management Methods
  const adminCreateDriverAccount = (params: {
    schoolId: string;
    name: string;
    phone: string;
    username: string;
    password: string;
    conductorName?: string;
    conductorPhone?: string;
    busNumber?: string;
  }) => {
    const cleanName = params.name.trim();
    const cleanPhone = params.phone.trim();
    const cleanUsername = params.username.trim().toLowerCase();
    const cleanPassword = params.password.trim() || 'Driver@123';
    const cleanConductorName = params.conductorName ? params.conductorName.trim() : undefined;
    const cleanConductorPhone = params.conductorPhone ? params.conductorPhone.trim() : undefined;

    // Check unique username
    if (driverAccounts.some(d => d.username?.toLowerCase() === cleanUsername)) {
      return {
        success: false,
        error: `Username "${cleanUsername}" is already in use. Please select a unique username.`
      };
    }

    const targetSchool = schools.find(s => s.id === params.schoolId) || schools[0];
    const newId = 'drv-' + Date.now();
    const newDriverId = 'DRV-' + Math.floor(100 + Math.random() * 900);

    const newAccount: DriverAccount = {
      id: newId,
      name: cleanName,
      username: cleanUsername,
      phone: cleanPhone,
      driverId: newDriverId,
      licenseNumber: 'TN-01-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000),
      organizationId: targetSchool.id,
      organizationName: targetSchool.name,
      accountStatus: 'active',
      passwordHash: cleanPassword,
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      rating: 5.0,
      tripsCompleted: 0,
      experienceYears: 5,
      currentBusNumber: params.busNumber || 'AP-05',
      lastLogin: 'Not logged in yet',
      conductorName: cleanConductorName,
      conductorPhone: cleanConductorPhone,
      profileCompleted: true,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      createdByAdmin: true,
      authorizedDevices: []
    };

    const updated = [newAccount, ...driverAccounts];
    setDriverAccounts(updated);
    try {
      localStorage.setItem('busbuddy_driver_accounts_v2', JSON.stringify(updated));
    } catch (e) {}

    addAuditLog(`Admin created driver account ${cleanName} (@${cleanUsername}) for ${targetSchool.name}`, 'Administrator', 'Admin');
    return { success: true, account: newAccount };
  };

  const adminUpdateDriverAccount = ({
    driverId,
    updates
  }: {
    driverId: string;
    updates: Partial<DriverAccount> & { newPassword?: string };
  }) => {
    let usernameError = false;
    if (updates.username) {
      const cleanUser = updates.username.trim().toLowerCase();
      const isDuplicate = driverAccounts.some(d => d.id !== driverId && d.driverId !== driverId && d.username?.toLowerCase() === cleanUser);
      if (isDuplicate) {
        return { success: false, error: 'Username is already taken by another driver.' };
      }
    }

    const updatedAccounts = driverAccounts.map(d => {
      if (d.id === driverId || d.driverId === driverId) {
        const next: DriverAccount = {
          ...d,
          ...updates,
          username: updates.username ? updates.username.trim().toLowerCase() : d.username,
          updatedAt: new Date().toISOString().split('T')[0]
        };
        if (updates.newPassword && updates.newPassword.trim()) {
          next.passwordHash = updates.newPassword.trim();
        }
        return next;
      }
      return d;
    });

    setDriverAccounts(updatedAccounts);
    try {
      localStorage.setItem('busbuddy_driver_accounts_v2', JSON.stringify(updatedAccounts));
    } catch (e) {}

    addAuditLog(`Admin updated driver #${driverId} profile and assignment`, 'Administrator', 'Admin');
    return { success: true };
  };

  const resetDriverPasswordSecurely = ({
    driverId,
    newPassword
  }: {
    driverId: string;
    newPassword: string;
  }) => {
    const cleanPass = newPassword.trim();
    if (!cleanPass || cleanPass.length < 4) {
      return { success: false, error: 'Password must be at least 4 characters.' };
    }

    const updatedAccounts = driverAccounts.map(d => {
      if (d.id === driverId || d.driverId === driverId || d.username?.toLowerCase() === driverId.toLowerCase()) {
        return {
          ...d,
          passwordHash: cleanPass,
          updatedAt: new Date().toISOString().split('T')[0]
        };
      }
      return d;
    });

    setDriverAccounts(updatedAccounts);
    try {
      localStorage.setItem('busbuddy_driver_accounts_v2', JSON.stringify(updatedAccounts));
    } catch (e) {}

    addAuditLog(`Secure password reset performed for driver #${driverId}`, 'Administrator', 'Admin');
    return { success: true };
  };

  // =========================================================================
  // SIMPLIFIED BUS & DRIVER MANAGEMENT (Single Source of Truth)
  // =========================================================================

  const loginDriverWithBusPin = ({
    schoolId,
    busNumber,
    pin
  }: {
    schoolId: string;
    busNumber: string;
    pin: string;
  }): { success: boolean; error?: string } => {
    const targetSchool = schools.find(s => s.id === schoolId);
    if (!targetSchool) {
      return { 
        success: false, 
        error: 'Invalid bus or access PIN. Please check your details and try again.' 
      };
    }

    const cleanBusNum = busNumber.trim().toLowerCase();
    const cleanPin = pin.trim();

    // Look for bus belonging to that school with matching bus number
    const targetBus = buses.find(b => {
      const schoolMatch = (b.schoolId === schoolId) || 
        (b.schoolName && b.schoolName.toLowerCase() === targetSchool.name.toLowerCase());
      
      const bNum = b.busNumber.trim().toLowerCase();
      const numMatch = bNum === cleanBusNum ||
        bNum.replace(/^bus\s+/i, '') === cleanBusNum.replace(/^bus\s+/i, '') ||
        bNum.replace(/[^a-z0-9]/g, '') === cleanBusNum.replace(/[^a-z0-9]/g, '');

      return schoolMatch && numMatch;
    });

    if (!targetBus) {
      return { 
        success: false, 
        error: 'Invalid bus or access PIN. Please check your details and try again.' 
      };
    }

    // Check if bus access is active
    if (targetBus.accessStatus === 'inactive') {
      return { 
        success: false, 
        error: 'Access for this bus has been deactivated by the School Administrator. Please contact your school.' 
      };
    }

    // Verify 4-digit PIN: Check school universal Daily Driver PIN or bus access PIN (both synced)
    const schoolDailyPin = targetSchool.dailyDriverPin || '1234';
    const busPin = targetBus.accessPin || schoolDailyPin;
    if (cleanPin !== schoolDailyPin && cleanPin !== busPin) {
      return { 
        success: false, 
        error: `Incorrect Driver Access PIN. The School Admin updates the daily PIN for all drivers (Current Daily PIN: ${schoolDailyPin}).` 
      };
    }

    // Success! Load associated data and directly open Driver Dashboard
    setSelectedSchoolId(targetSchool.id);
    setSelectedBusId(targetBus.id);

    const driverName = targetBus.driverName || 'Driver';
    const driverContact = targetBus.driverContact || targetBus.driverPhone || '';
    const conductorName = targetBus.conductorName || undefined;
    const conductorContact = targetBus.conductorContact || targetBus.conductorPhone || undefined;

    // Sync driver state
    setDriver({
      id: targetBus.driverId || `drv-${targetBus.id}`,
      name: driverName,
      phone: driverContact,
      driverId: targetBus.driverId || `DRV-${targetBus.busNumber}`,
      organizationId: targetSchool.id,
      organizationName: targetSchool.name,
      rating: 4.9,
      tripsCompleted: 142,
      licenseNumber: `HMV-${targetBus.busNumber}`,
      experienceYears: 8,
      photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
      status: 'active',
      assignedBusNumber: targetBus.busNumber
    });

    setCurrentDriverAccount({
      id: targetBus.driverId || `drv-${targetBus.id}`,
      name: driverName,
      phone: driverContact,
      username: driverName.toLowerCase().replace(/\s+/g, '_'),
      driverId: targetBus.driverId || `DRV-${targetBus.busNumber}`,
      licenseNumber: `HMV-${targetBus.busNumber}`,
      organizationId: targetSchool.id,
      organizationName: targetSchool.name,
      accountStatus: 'active',
      photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
      rating: 4.9,
      tripsCompleted: 142,
      experienceYears: 8,
      currentBusNumber: targetBus.busNumber,
      assignedBusNumber: targetBus.busNumber,
      conductorName: conductorName,
      conductorPhone: conductorContact,
      authorizedDevices: []
    });

    // Ensure trips for this bus are ready for today so driver can select and start ride
    setTrips(prev => {
      const busTrips = prev.filter(t => t.vehicleId === targetBus.id || t.busNumber === targetBus.busNumber);
      if (busTrips.length >= 2) return prev;

      const morningTrip: Trip = {
        id: `trip-${targetBus.id}-morning`,
        tripNumber: 1,
        title: `Trip 1 — Morning Pickup (${targetBus.busNumber})`,
        shiftType: 'morning_pickup',
        driverId: targetBus.driverId || `drv-${targetBus.id}`,
        driverName: driverName,
        driverPhone: driverContact,
        vehicleId: targetBus.id,
        busNumber: targetBus.busNumber,
        plateNumber: targetBus.plateNumber,
        organizationId: targetSchool.id,
        organizationName: targetSchool.name,
        routeId: targetBus.routeId || 'route-7',
        routeName: targetBus.routeName || `${targetBus.busNumber} Main Route`,
        origin: 'Depot / Agara Lake',
        destination: targetSchool.name,
        scheduledStart: '07:15 AM',
        scheduledEnd: '08:30 AM',
        scheduledDate: 'Today',
        status: 'SCHEDULED',
        studentsCount: targetBus.occupancy || 28,
        avgSpeedKmH: 32
      };

      const afternoonTrip: Trip = {
        id: `trip-${targetBus.id}-afternoon`,
        tripNumber: 2,
        title: `Trip 2 — Afternoon Return (${targetBus.busNumber})`,
        shiftType: 'afternoon_drop',
        driverId: targetBus.driverId || `drv-${targetBus.id}`,
        driverName: driverName,
        driverPhone: driverContact,
        vehicleId: targetBus.id,
        busNumber: targetBus.busNumber,
        plateNumber: targetBus.plateNumber,
        organizationId: targetSchool.id,
        organizationName: targetSchool.name,
        routeId: targetBus.routeId || 'route-7',
        routeName: targetBus.routeName || `${targetBus.busNumber} Main Route`,
        origin: targetSchool.name,
        destination: 'Depot / Agara Lake',
        scheduledStart: '03:15 PM',
        scheduledEnd: '04:45 PM',
        scheduledDate: 'Today',
        status: 'SCHEDULED',
        studentsCount: targetBus.occupancy || 28,
        avgSpeedKmH: 30
      };

      return [morningTrip, afternoonTrip, ...prev];
    });

    // Save active driver session in localStorage
    try {
      localStorage.setItem('busbuddy_driver_session_v4', JSON.stringify({
        schoolId: targetSchool.id,
        busId: targetBus.id,
        busNumber: targetBus.busNumber,
        timestamp: Date.now()
      }));
    } catch (e) {}

    addAuditLog(`Driver ${driverName} logged into Bus ${targetBus.busNumber} via 4-digit PIN`, driverName, 'Driver', `School: ${targetSchool.name}`);

    // Direct transition to Driver Dashboard
    setCurrentRole('driver');
    setActiveTab('dashboard');

    return { success: true };
  };

  const addBusWithDriver = (params: {
    schoolId: string;
    busNumber: string;
    driverName: string;
    driverContact: string;
    conductorName?: string;
    conductorContact?: string;
    accessPin: string;
    plateNumber?: string;
    capacity?: number;
    model?: string;
  }): { success: boolean; error?: string; bus?: Bus } => {
    const cleanBusNum = params.busNumber.trim().toUpperCase();
    const cleanDriverName = params.driverName.trim();
    const cleanDriverContact = params.driverContact.trim();
    const cleanPin = params.accessPin.trim();

    if (!cleanBusNum) return { success: false, error: 'Bus Number is required.' };
    if (!cleanDriverName) return { success: false, error: 'Driver Name is required.' };
    if (!cleanDriverContact) return { success: false, error: 'Driver Contact Number is required.' };
    if (!cleanPin || !/^\d{4}$/.test(cleanPin)) {
      return { success: false, error: '4-Digit Driver Access PIN must be exactly 4 numeric digits.' };
    }

    const targetSchool = schools.find(s => s.id === params.schoolId) || selectedSchool;

    // Check duplicate bus number for this school
    const isDuplicate = buses.some(b => 
      (b.schoolId === targetSchool.id || b.schoolName === targetSchool.name) &&
      b.busNumber.toUpperCase() === cleanBusNum
    );
    if (isDuplicate) {
      return { success: false, error: `Bus Number "${cleanBusNum}" already exists for ${targetSchool.name}.` };
    }

    const newId = `bus-${cleanBusNum.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`;
    const newBus: Bus = {
      id: newId,
      schoolId: targetSchool.id,
      schoolName: targetSchool.name,
      busNumber: cleanBusNum,
      plateNumber: params.plateNumber?.trim().toUpperCase() || `KA-01-EQ-${Math.floor(1000 + Math.random() * 9000)}`,
      capacity: params.capacity || 40,
      occupancy: 0,
      model: params.model?.trim() || 'Tata Starbus Skool 40S',
      currentLat: 12.9121,
      currentLng: 77.6445,
      heading: 0,
      speedKmH: 0,
      fuelPercent: 90,
      engineTempC: 30,
      driverId: `drv-${newId}`,
      driverName: cleanDriverName,
      driverPhone: cleanDriverContact,
      driverContact: cleanDriverContact,
      conductorName: params.conductorName?.trim() || undefined,
      conductorPhone: params.conductorContact?.trim() || undefined,
      conductorContact: params.conductorContact?.trim() || undefined,
      accessPin: cleanPin,
      accessStatus: 'active',
      routeId: 'route-1',
      routeName: `${cleanBusNum} Campus Route`,
      status: 'idle',
      lastUpdated: 'Just now',
      nextStopName: 'Main School Depot',
      etaMinutes: 0,
      distanceRemainingKm: 0
    };

    setBuses(prev => [newBus, ...prev]);
    addAuditLog(`School Admin created bus ${cleanBusNum} assigned to driver ${cleanDriverName}`, 'School Admin', 'Admin', `School: ${targetSchool.name}`);

    return { success: true, bus: newBus };
  };

  const updateBusAndDriver = (busId: string, updates: {
    busNumber?: string;
    plateNumber?: string;
    driverName?: string;
    driverContact?: string;
    conductorName?: string;
    conductorContact?: string;
    capacity?: number;
    model?: string;
  }): { success: boolean; error?: string } => {
    setBuses(prev => prev.map(b => {
      if (b.id !== busId) return b;
      const cleanBusNum = updates.busNumber !== undefined ? updates.busNumber.trim().toUpperCase() : b.busNumber;
      const cleanDriverName = updates.driverName !== undefined ? updates.driverName.trim() : b.driverName;
      const cleanDriverContact = updates.driverContact !== undefined ? updates.driverContact.trim() : (b.driverContact || b.driverPhone);
      const cleanConductorName = updates.conductorName !== undefined ? (updates.conductorName.trim() || undefined) : b.conductorName;
      const cleanConductorContact = updates.conductorContact !== undefined ? (updates.conductorContact.trim() || undefined) : (b.conductorContact || b.conductorPhone);

      return {
        ...b,
        busNumber: cleanBusNum || b.busNumber,
        plateNumber: updates.plateNumber !== undefined ? updates.plateNumber.trim() : b.plateNumber,
        driverName: cleanDriverName || b.driverName,
        driverPhone: cleanDriverContact || b.driverPhone,
        driverContact: cleanDriverContact || b.driverContact,
        conductorName: cleanConductorName,
        conductorPhone: cleanConductorContact,
        conductorContact: cleanConductorContact,
        capacity: updates.capacity !== undefined ? updates.capacity : b.capacity,
        model: updates.model !== undefined ? updates.model.trim() : b.model
      };
    }));

    addAuditLog(`Admin updated details for bus ${busId}`, 'Admin', 'Admin');
    return { success: true };
  };

  const changeBusAccessPin = (busId: string, newPin: string): { success: boolean; error?: string } => {
    const cleanPin = newPin.trim();
    if (!/^\d{4}$/.test(cleanPin)) {
      return { success: false, error: 'Driver Access PIN must be exactly 4 numeric digits.' };
    }

    setBuses(prev => prev.map(b => {
      if (b.id !== busId) return b;
      return { ...b, accessPin: cleanPin };
    }));

    addAuditLog(`Admin reset 4-digit access PIN for bus ${busId}`, 'Admin', 'Admin');
    return { success: true };
  };

  const toggleBusAccessStatus = (busId: string): { success: boolean; newStatus?: 'active' | 'inactive'; error?: string } => {
    let nextStatus: 'active' | 'inactive' = 'active';
    setBuses(prev => prev.map(b => {
      if (b.id !== busId) return b;
      nextStatus = b.accessStatus === 'active' ? 'inactive' : 'active';
      return { ...b, accessStatus: nextStatus };
    }));

    addAuditLog(`Admin toggled bus ${busId} access status to ${nextStatus}`, 'Admin', 'Admin');
    return { success: true, newStatus: nextStatus };
  };

  // School Admin Daily Driver PIN Management (Universal for all bus drivers)
  const updateDailyDriverPin = (schoolId: string, newPin: string): { success: boolean; error?: string } => {
    const cleanPin = newPin.trim();
    if (!/^\d{4}$/.test(cleanPin)) {
      return { success: false, error: 'Daily Driver PIN must be exactly 4 numeric digits.' };
    }

    const targetSchool = schools.find(s => s.id === schoolId) || selectedSchool;
    const updateTime = `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    // 1. Update school's daily PIN and record timestamp
    setSchools(prev => prev.map(s => {
      if (s.id === schoolId || s.name.toLowerCase() === targetSchool.name.toLowerCase()) {
        return {
          ...s,
          dailyDriverPin: cleanPin,
          dailyDriverPinUpdatedAt: updateTime
        };
      }
      return s;
    }));

    // 2. Synchronize all fleet buses of this school so all drivers share the exact same PIN
    setBuses(prev => prev.map(b => {
      const isMatch = (b.schoolId === schoolId) || 
        (b.schoolName && b.schoolName.toLowerCase() === targetSchool.name.toLowerCase());
      if (isMatch) {
        return {
          ...b,
          accessPin: cleanPin
        };
      }
      return b;
    }));

    // 3. Register audit log
    addAuditLog(
      `School Admin changed Daily Driver PIN for all buses to ${cleanPin}`,
      'School Administrator',
      'Admin',
      `School: ${targetSchool.name} • Synchronized across all fleet buses`
    );

    // 4. Issue system notification
    const newNotif: Notification = {
      id: `notif-pin-${Date.now()}`,
      title: 'Daily Driver PIN Updated',
      message: `School Admin set the universal driver PIN to "${cleanPin}" for all buses. All fleet drivers will use this PIN.`,
      type: 'info',
      category: 'emergency',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    return { success: true };
  };

  // Advertisements
  const createAdvertisement = (adData: Omit<Advertisement, 'id' | 'createdAt' | 'views' | 'clicks'>) => {
    const newAd: Advertisement = {
      ...adData,
      id: `ad-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      publishedAt: adData.status === 'published' ? new Date().toISOString().split('T')[0] : undefined,
      views: 0,
      clicks: 0
    };
    setAdvertisements(prev => [newAd, ...prev]);
    addAuditLog(`Created Advertisement: ${newAd.title} (${newAd.status})`);
    return newAd;
  };

  const updateAdvertisement = (id: string, updates: Partial<Advertisement>) => {
    setAdvertisements(prev => prev.map(ad => {
      if (ad.id === id) {
        const isPublishing = updates.status === 'published' && ad.status !== 'published';
        return {
          ...ad,
          ...updates,
          publishedAt: isPublishing ? new Date().toISOString().split('T')[0] : (updates.publishedAt || ad.publishedAt)
        };
      }
      return ad;
    }));
    addAuditLog(`Updated Advertisement #${id}`);
  };

  const setAdStatus = (id: string, status: AdStatus) => {
    setAdvertisements(prev => prev.map(ad => {
      if (ad.id === id) {
        const isPublishing = status === 'published' && ad.status !== 'published';
        return {
          ...ad,
          status,
          publishedAt: isPublishing ? new Date().toISOString().split('T')[0] : ad.publishedAt
        };
      }
      return ad;
    }));
    addAuditLog(`Set Advertisement #${id} status to ${status}`);
  };

  const deleteAdvertisement = (id: string) => {
    setAdvertisements(prev => prev.filter(ad => ad.id !== id));
    addAuditLog(`Deleted Advertisement #${id}`);
  };

  const recordAdView = (id: string) => {
    setAdvertisements(prev => prev.map(ad => ad.id === id ? { ...ad, views: ad.views + 1 } : ad));
  };

  const recordAdClick = (id: string) => {
    setAdvertisements(prev => prev.map(ad => ad.id === id ? { ...ad, clicks: ad.clicks + 1 } : ad));
    addAuditLog(`Parent clicked Advertisement #${id} CTA link`);
  };

  const dismissAd = (id: string) => {
    setDismissedAdIds(prev => prev.includes(id) ? prev : [...prev, id]);
  };

  const addSchool = (schoolData: Omit<SchoolDistrict, 'id' | 'joinedDate'>) => {
    const newId = 'sch-' + (schools.length + 1);
    const newSchool: SchoolDistrict = {
      ...schoolData,
      id: newId,
      joinedDate: 'Just now'
    };
    setSchools(prev => [newSchool, ...prev]);
    addAuditLog(`Onboarded new school district: ${schoolData.name} (${schoolData.city}, ${schoolData.state})`);
  };

  const updateSchool = (id: string, updates: Partial<SchoolDistrict>) => {
    setSchools(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    const target = schools.find(s => s.id === id);
    addAuditLog(`Updated school settings for ${target?.name || id}: ${Object.keys(updates).join(', ')}`);
  };

  const deleteSchool = (id: string) => {
    const target = schools.find(s => s.id === id);
    setSchools(prev => prev.filter(s => s.id !== id));
    addAuditLog(`Suspended & purged tenant environment for ${target?.name || id}`);
  };

  const loginUser = (role: UserRole, schoolId?: string, driverAccountId?: string) => {
    if (schoolId) setSelectedSchoolId(schoolId);
    if (role === 'parent') {
      setDismissedAdIds([]); // Reset dismissed ads on EVERY Parent login
    }
    if (role === 'driver' && driverAccountId) {
      const match = driverAccounts.find(d => d.id === driverAccountId);
      if (match) {
        setCurrentDriverAccount(match);
      }
    }
    setCurrentRole(role);
    setActiveTab('dashboard');
  };

  const logoutUser = () => {
    setCurrentRole(null);
    setDismissedAdIds([]);
  };

  // Role tab default reset when switching roles
  useEffect(() => {
    setActiveTab('dashboard');
    if (currentRole === 'parent') {
      setDismissedAdIds([]);
    }
  }, [currentRole]);

  // Smooth Bus Movement Simulation Loop
  useEffect(() => {
    if (!isTripActive) return;

    const interval = setInterval(() => {
      setWaypointIndex(prevIdx => {
        const nextIdx = (prevIdx + 1) % ROUTE_WAYPOINTS.length;
        const targetPt = ROUTE_WAYPOINTS[nextIdx];
        
        // Update live coordinates
        setBusLocation({ lat: targetPt[0], lng: targetPt[1] });
        
        // Random speed variance based on traffic
        const baseSpeed = trafficCondition === 'heavy' ? 18 : trafficCondition === 'moderate' ? 28 : 42;
        const randomVariance = Math.floor(Math.random() * 6) - 3;
        const updatedSpeed = Math.max(12, baseSpeed + randomVariance);
        setBusSpeed(updatedSpeed);

        // Update ETA & Distance
        const remainingSteps = ROUTE_WAYPOINTS.length - 1 - nextIdx;
        const newDist = Math.max(0.2, parseFloat((remainingSteps * 0.85).toFixed(1)));
        const newEta = Math.max(1, Math.round((newDist / Math.max(20, updatedSpeed)) * 60));
        setDistanceRemainingKm(newDist);
        setEtaMinutes(newEta);

        // Update selected Bus object in list
        setBuses(prevBuses => prevBuses.map(b => {
          if (b.id === selectedBusId || b.id === 'bus-ap-05') {
            return {
              ...b,
              currentLat: targetPt[0],
              currentLng: targetPt[1],
              speedKmH: updatedSpeed,
              etaMinutes: newEta,
              distanceRemainingKm: newDist,
              lastUpdated: 'Just now'
            };
          }
          return b;
        }));

        // Update stop completion status
        if (nextIdx < stops.length) {
          setStops(prevStops => prevStops.map((st, i) => {
            if (i < nextIdx) return { ...st, status: 'completed' as const };
            if (i === nextIdx) return { ...st, status: 'current' as const };
            return { ...st, status: 'upcoming' as const };
          }));
        }

        return nextIdx;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [isTripActive, trafficCondition, stops.length, selectedBusId]);

  const toggleTripActive = () => {
    if (!isTripActive) {
      startTripWithLocation(selectedBusId);
    } else {
      endDriverTrip();
    }
  };

  const triggerSimulatedDelay = () => {
    setTrafficCondition('heavy');
    setBusSpeed(14);
    setEtaMinutes(prev => prev + 8);
    setBuses(prev => prev.map(b => (b.id === selectedBusId || b.id === 'bus-ap-05') ? { ...b, status: 'delayed' } : b));
    
    const newNotif: Notification = {
      id: 'notif-' + Date.now(),
      title: 'Route Delay Reported',
      message: `Bus ${selectedBus.busNumber} encountered heavy traffic on 5th Ave. ETA increased by +8 minutes.`,
      type: 'warning',
      category: 'delay',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      busNumber: selectedBus.busNumber
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const triggerSimulatedSOS = () => {
    setIsTripActive(false);
    setIsLocationSharingActive(false);
    setBusSpeed(0);
    setBuses(prev => prev.map(b => (b.id === selectedBusId || b.id === 'bus-ap-05') ? { ...b, status: 'sos' } : b));

    const sosNotif: Notification = {
      id: 'sos-' + Date.now(),
      title: 'EMERGENCY: Vehicle Breakdown / SOS',
      message: `Bus ${selectedBus.busNumber} driver reported engine fault at Stop #5. Replacement Bus #112 dispatched.`,
      type: 'danger',
      category: 'emergency',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      busNumber: selectedBus.busNumber
    };
    setNotifications(prev => [sosNotif, ...prev]);
  };

  const triggerSimulatedGeofence = () => {
    const notif: Notification = {
      id: 'geo-' + Date.now(),
      title: 'Geofence Alert: Bus Approaching',
      message: `Bus ${selectedBus.busNumber} crossed 500m HSR Layout radius. Please proceed to Stop #3.`,
      type: 'info',
      category: 'geofence',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      busNumber: selectedBus.busNumber,
      studentName: 'Aarav Sharma'
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const boardStudent = (studentId: string) => {
    setStudents(prev => prev.map(st => {
      if (st.id === studentId) {
        const nextStatus = st.status === 'on_bus' ? 'school' : 'on_bus';
        return { ...st, status: nextStatus, actualTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      }
      return st;
    }));

    const targetStudent = students.find(s => s.id === studentId);
    if (targetStudent) {
      const boardNotif: Notification = {
        id: 'board-' + Date.now(),
        title: 'Student Boarded Safely',
        message: `${targetStudent.name} scanned NFC badge (${targetStudent.nfcTagId}) on Bus ${selectedBus.busNumber}.`,
        type: 'success',
        category: 'attendance',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
        studentName: targetStudent.name
      };
      setNotifications(prev => [boardNotif, ...prev]);
    }
  };

  const toggleStudentAttendance = (studentId: string, status: Student['status']) => {
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, status } : s));
  };

  const approvePickupRequest = (id: string) => {
    setPickupRequests(prev => prev.map(pr => pr.id === id ? { ...pr, status: 'approved' } : pr));
  };

  const rejectPickupRequest = (id: string) => {
    setPickupRequests(prev => prev.map(pr => pr.id === id ? { ...pr, status: 'rejected' } : pr));
  };

  const submitPickupRequest = (studentName: string, stop: string, notes?: string) => {
    const newReq: PickupRequest = {
      id: 'pr-' + Date.now(),
      studentName,
      parentName: 'Sarah Sharma',
      parentPhone: '+91 98450 12345',
      pickupStop: stop,
      requestedTime: 'Immediate Shuttle Request',
      busNumber: selectedBus.busNumber,
      status: 'pending',
      notes
    };
    setPickupRequests(prev => [newReq, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const sendAnnouncement = (title: string, message: string) => {
    const annNotif: Notification = {
      id: 'ann-' + Date.now(),
      title: `[School Admin] ${title}`,
      message,
      type: 'info',
      category: 'info' as any,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNotifications(prev => [annNotif, ...prev]);
  };

  // Route Operations
  const addRoute = (routeData: Omit<Route, 'id' | 'createdAt'>): Route => {
    const newRoute: Route = {
      ...routeData,
      id: 'route-' + Date.now(),
      createdAt: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
    };
    setRoutes(prev => [newRoute, ...prev]);
    setActiveRouteId(newRoute.id);
    addAuditLog(`Created Route ${newRoute.code || newRoute.name}`, 'School Admin', 'School Admin', `Created route path with ${newRoute.waypoints.length} waypoints (${newRoute.totalDistanceKm} km)`);
    return newRoute;
  };

  const updateRoute = (id: string, updates: Partial<Route>) => {
    setRoutes(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    addAuditLog(`Updated Route ${id}`, 'School Admin', 'School Admin', 'Route geometry/path modified');
  };

  const deleteRoute = (id: string) => {
    setRoutes(prev => prev.filter(r => r.id !== id));
    addAuditLog(`Deleted Route ${id}`, 'School Admin', 'School Admin', 'Route removed from system');
  };

  const resetSimulation = () => {
    setIsTripActive(false);
    setIsLocationSharingActive(false);
    setWaypointIndex(4);
    setBusLocation({ lat: 12.9121, lng: 77.6445 });
    setBusSpeed(34);
    setEtaMinutes(6);
    setDistanceRemainingKm(3.2);
    setTrafficCondition('low');
    setBuses(INITIAL_BUSES);
    setStops(INITIAL_STOPS);
  };

  return (
    <TransportContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        activeTab,
        setActiveTab,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        selectedSchool,
        setSelectedSchoolId,
        loginUser,
        logoutUser,
        transportUserSession,
        authenticateTransportUser,
        resetTransportUserSession,
        loginTransportUserWithSavedSession,
        driverAccounts,
        currentDriverAccount,
        setCurrentDriverAccount,
        dailyAssignments,
        currentDailyAssignment,
        trips,
        activeTrip,
        selectedTripId,
        setSelectedTripId,
        trackingStatus,
        driverTrips,
        activeDriverTrip,
        activeTrackingSession,
        isLocationSharingActive,
        gpsSignalQuality,
        setGpsSignalQuality,
        isNetworkOnline,
        setNetworkOnline,
        hasLocationPermission,
        setHasLocationPermission,
        startTrip,
        endTrip,
        createCustomTrip,
        startDriverTrackingSession,
        endDriverTrackingSession,
        updateDriverLocationStatus,
        loginDriverAccount,
        verifyAndAuthorizeDevice,
        revokeDriverDevice,
        selectDailyBus,
        startTripWithLocation,
        endDriverTrip,
        addDriverAccount,
        updateDriverPassword,
        toggleDriverAccountStatus,
        updateDriverProfile,
        registerDriverAccount,
        loginDriverWithCredentials,
        loginDriverWithUsernamePassword,
        isUsernameAvailable,
        adminCreateDriverAccount,
        adminUpdateDriverAccount,
        resetDriverPasswordSecurely,
        loginDriverWithBusPin,
        addBusWithDriver,
        updateBusAndDriver,
        changeBusAccessPin,
        updateDailyDriverPin,
        toggleBusAccessStatus,
        isTripActive,
        toggleTripActive,
        waypointIndex,
        busLocation,
        busSpeed,
        etaMinutes,
        distanceRemainingKm,
        trafficCondition,
        setTrafficCondition,
        geofenceActive,
        setGeofenceActive,
        buses,
        selectedBus,
        setSelectedBusId,
        routes,
        activeRouteId,
        setActiveRouteId,
        addRoute,
        updateRoute,
        deleteRoute,
        stops,
        students,
        driver,
        notifications,
        schools,
        pickupRequests,
        auditLogs,
        advertisements,
        dismissedAdIds,
        addSchool,
        updateSchool,
        deleteSchool,
        addAuditLog,
        triggerSimulatedDelay,
        triggerSimulatedSOS,
        triggerSimulatedGeofence,
        boardStudent,
        toggleStudentAttendance,
        approvePickupRequest,
        rejectPickupRequest,
        submitPickupRequest,
        markNotificationRead,
        sendAnnouncement,
        resetSimulation,
        createAdvertisement,
        updateAdvertisement,
        setAdStatus,
        deleteAdvertisement,
        recordAdView,
        recordAdClick,
        dismissAd
      }}
    >
      {children}
    </TransportContext.Provider>
  );
};

export const useTransport = () => {
  const context = useContext(TransportContext);
  if (!context) {
    throw new Error('useTransport must be used within a TransportProvider');
  }
  return context;
};


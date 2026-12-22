export type UserRole = 'parent' | 'driver' | 'admin' | 'owner';

export type StudentAttendanceStatus = 'home' | 'boarding' | 'on_bus' | 'school' | 'absent';

export interface Student {
  id: string;
  name: string;
  grade: string;
  schoolName: string;
  busId: string;
  busNumber: string;
  stopName: string;
  scheduledTime: string;
  actualTime?: string;
  status: StudentAttendanceStatus;
  seatNumber: string;
  nfcTagId: string;
  photoUrl: string;
  parentName: string;
  parentPhone: string;
  admissionId?: string;
  section?: string;
  secondaryParentName?: string;
  secondaryParentPhone?: string;
  parentEmail?: string;
  dropStopName?: string;
  dropTime?: string;
  pickupTime?: string;
  transportStatus?: 'active' | 'suspended' | 'inactive';
  bloodGroup?: string;
  emergencyContact?: string;
  routeId?: string;
  routeName?: string;
}

export interface AuthorizedDevice {
  id: string;
  driverId: string;
  organizationId: string;
  deviceName: string;
  deviceId: string;
  status: 'authorized' | 'revoked' | 'pending';
  firstLogin: string;
  lastLogin: string;
  ipAddress?: string;
  browser?: string;
}

export type TripStatus = 'SCHEDULED' | 'READY' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type TrackingStatus = 'IDLE' | 'STARTING' | 'LIVE' | 'STOPPING' | 'STOPPED';

export interface Trip {
  id: string;
  tripNumber: number;
  title: string;
  shiftType: 'morning_pickup' | 'morning_drop' | 'afternoon_pickup' | 'afternoon_drop' | 'custom';
  driverId: string;
  driverName: string;
  driverPhone: string;
  vehicleId: string;
  busNumber: string;
  plateNumber?: string;
  organizationId?: string;
  organizationName?: string;
  routeId: string;
  routeName: string;
  origin: string;
  destination: string;
  scheduledStart: string; // e.g. "07:00 AM"
  scheduledEnd: string;   // e.g. "08:30 AM"
  scheduledDate: string;  // e.g. "21 Aug 2026"
  actualStart?: string;
  actualEnd?: string;
  status: TripStatus;
  startLatitude?: number;
  startLongitude?: number;
  endLatitude?: number;
  endLongitude?: number;
  startedAtMs?: number;
  endedAtMs?: number;
  durationMinutes?: number;
  avgSpeedKmH?: number;
  studentsCount?: number;
  notes?: string;
}

export interface LocationUpdate {
  id: string;
  tripId: string;
  driverId: string;
  vehicleId: string;
  latitude: number;
  longitude: number;
  speedKmH: number;
  accuracy: number;
  timestamp: number;
  status: 'live' | 'interrupted' | 'unavailable';
}

export interface DriverTrackingSession {
  id: string;
  tripId?: string;
  organizationId: string;
  organizationName: string;
  busId: string;
  busNumber: string;
  pin: string;
  startedAt: number; // Epoch timestamp in ms
  status: 'active' | 'completed';
  lastLocationTimestamp?: number;
  locationStatus: 'live' | 'interrupted' | 'unavailable';
}

export interface TransportUserSession {
  schoolId: string;
  schoolName: string;
  busId: string;
  busNumber: string;
  pin: string;
  authenticatedAt: number;
}

export interface DailyBusAssignment {
  id: string;
  driverId: string;
  driverName: string;
  organizationId: string;
  organizationName: string;
  busId: string;
  busNumber: string;
  routeId: string;
  routeName: string;
  date: string;
  status: 'active' | 'completed' | 'cancelled';
  shift: string;
}

export interface DriverTripRecord {
  id: string;
  driverId: string;
  driverName: string;
  organizationId: string;
  busId: string;
  busNumber: string;
  routeId: string;
  routeName: string;
  date: string;
  startTime: string;
  endTime?: string;
  status: 'active' | 'completed' | 'scheduled';
  studentsCount: number;
  durationMinutes?: number;
  avgSpeedKmH?: number;
}

export interface DriverAccount {
  id: string;
  name: string;
  phone: string;
  username: string; // Unique username for login
  email?: string;
  driverId: string; // e.g. DRV-001
  licenseNumber: string;
  organizationId: string;
  organizationName: string;
  accountStatus: 'active' | 'suspended' | 'pending_activation';
  passwordHash?: string; // Securely stored / hashed credential
  photoUrl: string;
  rating: number;
  tripsCompleted: number;
  experienceYears: number;
  currentBusNumber?: string;
  assignedBusNumber?: string;
  currentTripId?: string;
  lastLogin?: string;
  authorizedDevices: AuthorizedDevice[];
  conductorName?: string;
  conductorPhone?: string;
  profileCompleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdByAdmin?: boolean;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  rating: number;
  tripsCompleted: number;
  licenseNumber: string;
  experienceYears: number;
  photoUrl: string;
  status: 'active' | 'break' | 'offline';
  assignedBusNumber: string;
  driverId?: string;
  organizationId?: string;
  organizationName?: string;
  accountStatus?: 'active' | 'suspended' | 'pending_activation';
}

export interface Stop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  scheduledTime: string;
  actualTime?: string;
  status: 'completed' | 'current' | 'upcoming';
  studentCount: number;
  address: string;
}

export interface Route {
  id: string;
  code: string;
  name: string;
  schoolName?: string;
  waypoints: [number, number][];
  totalDistanceKm: number;
  estimatedMinutes: number;
  status?: 'active' | 'inactive';
  description?: string;
  createdAt?: string;
  stops?: Stop[];
}

export interface Bus {
  id: string;
  schoolId?: string;
  busNumber: string;
  plateNumber: string;
  capacity: number;
  occupancy: number;
  model: string;
  currentLat: number;
  currentLng: number;
  heading: number; // degrees 0-360
  speedKmH: number;
  fuelPercent: number;
  engineTempC: number;
  driverId: string;
  driverName: string;
  driverPhone: string;
  driverContact?: string; // alias for driverPhone
  conductorName?: string;
  conductorPhone?: string;
  conductorContact?: string; // alias for conductorPhone
  accessPin?: string; // 4-digit driver access PIN
  accessStatus?: 'active' | 'inactive';
  routeId: string;
  routeName: string;
  schoolName: string;
  status: 'on_route' | 'idle' | 'delayed' | 'sos' | 'maintenance';
  lastUpdated: string;
  nextStopName: string;
  etaMinutes: number;
  distanceRemainingKm: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  category: 'geofence' | 'delay' | 'emergency' | 'pickup' | 'attendance';
  timestamp: string;
  read: boolean;
  busNumber?: string;
  studentName?: string;
}

export interface SchoolDistrict {
  id: string;
  name: string;
  code?: string;
  city: string;
  state: string;
  busesCount: number;
  studentsCount: number;
  plan: 'Basic' | 'Pro' | 'Enterprise';
  status: 'active' | 'pending' | 'suspended';
  mrrAmount: number;
  adminContact: string;
  contactEmail: string;
  joinedDate: string;
  dailyDriverPin?: string; // Daily universal 4-digit PIN for all bus drivers
  dailyDriverPinUpdatedAt?: string; // Timestamp when daily PIN was last updated by School Admin
}

export interface PickupRequest {
  id: string;
  studentName: string;
  parentName: string;
  parentPhone: string;
  pickupStop: string;
  requestedTime: string;
  busNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string;
}

export interface WeatherInfo {
  temperatureC: number;
  condition: string;
  icon: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  ipAddress: string;
  details?: string;
}

export type AdMediaType = 'image' | 'video';
export type AdStatus = 'draft' | 'published' | 'paused' | 'archived';

export interface Advertisement {
  id: string;
  title: string;
  description?: string;
  mediaType: AdMediaType;
  mediaUrl: string;
  mediaSource?: 'local' | 'url';
  fileName?: string;
  mediaDimensions?: string;
  videoDurationSeconds?: number;
  buttonText: string;
  destinationUrl: string;
  advertiserName?: string;
  campaignName?: string;
  status: AdStatus;
  createdAt: string;
  publishedAt?: string;
  views: number;
  clicks: number;
  priority?: number;
}

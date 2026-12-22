import { Student, Driver, Bus, Stop, Notification, SchoolDistrict, PickupRequest, AuditLog, DriverAccount, AuthorizedDevice, DailyBusAssignment, DriverTripRecord, Trip, Route } from '../types';

// Retired prototype. Never seed an installation or substitute a location for missing GPS.
export const SCHOOL_LOCATION = { lat: NaN, lng: NaN, name: '' };
export const PARENT_HOME_LOCATION = { lat: NaN, lng: NaN, name: '' };
export const INITIAL_DRIVER: Driver = {id:'', name:'', phone:'', rating:0, tripsCompleted:0, licenseNumber:'', experienceYears:0, photoUrl:'', status:'offline', assignedBusNumber:''};
export const ROUTE_WAYPOINTS: [number, number][] = [];
export const INITIAL_ROUTES: Route[] = [];
export const INITIAL_STOPS: Stop[] = [];
export const INITIAL_DRIVER_ACCOUNTS: DriverAccount[] = [];
export const INITIAL_DAILY_ASSIGNMENTS: DailyBusAssignment[] = [];
export const INITIAL_TRIPS: Trip[] = [];
export const INITIAL_TRIP_RECORDS: DriverTripRecord[] = [];
export const INITIAL_STUDENTS: Student[] = [];
export const INITIAL_BUSES: Bus[] = [];
export const INITIAL_NOTIFICATIONS: Notification[] = [];
export const INITIAL_SCHOOLS: SchoolDistrict[] = [];
export const INITIAL_PICKUP_REQUESTS: PickupRequest[] = [];
export const INITIAL_AUDIT_LOGS: AuditLog[] = [];
export const INITIAL_ADVERTISEMENTS: any[] = [];

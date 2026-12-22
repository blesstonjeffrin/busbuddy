import React from 'react';
import { useTransport } from '../../context/TransportContext';
import { 
  User, 
  Building2, 
  Phone, 
  ShieldCheck, 
  Bus, 
  ArrowLeft,
  UserCheck,
  Route,
  Lock,
  Info
} from 'lucide-react';

export const DriverProfile: React.FC = () => {
  const { 
    currentDriverAccount, 
    selectedSchool, 
    selectedBus, 
    buses,
    setActiveTab
  } = useTransport();

  const driver = currentDriverAccount;
  const currentAssignedBus = buses.find(b => b.id === selectedBus.id || b.busNumber === driver?.currentBusNumber) || selectedBus;

  const driverName = driver?.name || currentAssignedBus.driverName || 'Driver';
  const driverPhone = driver?.phone || currentAssignedBus.driverPhone || currentAssignedBus.driverContact || 'Not Registered';
  const conductorName = driver?.conductorName || currentAssignedBus.conductorName || 'No conductor assigned (Solo run)';
  const conductorPhone = driver?.conductorPhone || currentAssignedBus.conductorPhone || currentAssignedBus.conductorContact || 'Not Provided';
  const schoolName = driver?.organizationName || selectedSchool.name || 'Assigned School';
  const busNumber = currentAssignedBus.busNumber;
  const routeName = currentAssignedBus.routeName || `${busNumber} Campus Route`;
  const accountStatus = driver?.accountStatus || (currentAssignedBus.accessStatus === 'inactive' ? 'INACTIVE' : 'ACTIVE');

  return (
    <div id="driver-profile-view" className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          id="btn-back-to-dashboard"
          onClick={() => setActiveTab('dashboard')}
          className="px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer self-start"
        >
          <ArrowLeft className="w-4 h-4 text-amber-600" />
          <span>Back to Live Dashboard</span>
        </button>

        {/* Read-Only Status & Driver ID Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200/90 px-3.5 py-2 rounded-2xl shadow-2xs">
            <Lock className="w-3.5 h-3.5 text-slate-500" />
            <span>Read-Only Profile</span>
          </span>

          <span className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3.5 py-2 rounded-2xl shadow-2xs">
            Driver ID: <strong className="text-slate-900 font-mono">{driver?.driverId || 'DRV-001'}</strong>
          </span>
        </div>
      </div>

      {/* Profile Overview Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        
        {/* Driver Hero Header (Read-Only) */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100">
          <div className="w-24 h-24 rounded-3xl bg-amber-500/10 border-4 border-amber-200 text-amber-700 flex items-center justify-center font-black text-3xl shadow-md shrink-0">
            {driverName.charAt(0).toUpperCase()}
          </div>

          <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="font-heading font-extrabold text-2xl text-slate-900 truncate">
                {driverName}
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                accountStatus === 'ACTIVE' 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-rose-100 text-rose-800'
              }`}>
                {accountStatus}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-extrabold uppercase">
                ASSIGNED BY SCHOOL ADMIN
              </span>
            </div>

            <p className="text-xs text-slate-500 font-medium flex items-center justify-center sm:justify-start gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>{schoolName}</span>
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-1 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-semibold">{driverPhone}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Bus className="w-3.5 h-3.5 text-blue-500" />
                <span className="font-semibold">Bus {busNumber}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Route className="w-3.5 h-3.5 text-purple-500" />
                <span className="font-semibold truncate max-w-xs">{routeName}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Read-Only Information Sections */}
        <div className="space-y-6">
          
          {/* Section 1: Personal & Staff Details */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
                <User className="w-5 h-5 text-amber-600" />
                <span>PERSONAL & STAFF DETAILS</span>
              </h3>
              <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                Official Staff Record
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              
              {/* 1. Driver Full Name */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  Driver Full Name
                </span>
                <p className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-600" />
                  <span>{driverName}</span>
                </p>
              </div>

              {/* 2. Driver Mobile Number */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  Driver Mobile Number
                </span>
                <p className="font-mono font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-600" />
                  <span>{driverPhone}</span>
                </p>
              </div>

              {/* 3. Conductor Full Name */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  Conductor Full Name
                </span>
                <p className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <span>{conductorName}</span>
                </p>
              </div>

              {/* 4. Conductor Mobile Number */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  Conductor Mobile Number
                </span>
                <p className="font-mono font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <span>{conductorPhone}</span>
                </p>
              </div>

            </div>
          </div>

          {/* Section 2: Assigned Vehicle & Route Details */}
          <div className="space-y-3 pt-2">
            <h3 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
              <Bus className="w-5 h-5 text-blue-600" />
              <span>ASSIGNED VEHICLE & ROUTE DETAILS</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              
              {/* 5. Assigned Bus */}
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-1">
                <span className="text-blue-600 text-[10px] font-bold uppercase tracking-wider">
                  Assigned Bus
                </span>
                <p className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Bus className="w-4 h-4 text-blue-600" />
                  <span>Bus {busNumber}</span>
                </p>
                <p className="text-[11px] text-slate-500 font-mono">
                  Plate: {currentAssignedBus.plateNumber} • Capacity: {currentAssignedBus.capacity} seats
                </p>
              </div>

              {/* 6. Assigned Route */}
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                <span className="text-purple-600 text-[10px] font-bold uppercase tracking-wider">
                  Assigned Route
                </span>
                <p className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Route className="w-4 h-4 text-purple-600" />
                  <span>{routeName}</span>
                </p>
                <p className="text-[11px] text-slate-500">
                  Stops: {currentAssignedBus.stops?.length || 8} regular pickup/drop points
                </p>
              </div>

            </div>
          </div>

          {/* Section 3: School Assignment & Authorization */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center font-bold shrink-0">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-bold text-slate-900">{schoolName}</p>
                <p className="text-[11px] text-slate-500">
                  School / Organization • Account Status: <strong className="text-emerald-700 font-bold uppercase">{accountStatus}</strong>
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right text-[11px] text-slate-500">
              <p>Driver Authorization: <strong className="text-emerald-700 font-bold">Verified</strong></p>
              <p>Security PIN: <strong className="font-mono">••••</strong> (Set by School Admin)</p>
            </div>
          </div>

          {/* Administrative Notice */}
          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-blue-900 text-xs flex items-start gap-3">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold text-blue-950">Administrative Notice</p>
              <p className="text-blue-800/80 text-[11px] leading-relaxed">
                All driver profiles, staff contact numbers, vehicle assignments, and security PINs are strictly configured and managed by your School Administrator. Drivers do not have administrative editing permissions. For contact updates or bus reassignments, please coordinate directly with your School Transport Desk.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

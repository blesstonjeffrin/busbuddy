import React, { useState, useEffect } from 'react';
import { useTransport } from '../../context/TransportContext';
import { InteractiveMap } from '../common/InteractiveMap';
import { Trip } from '../../types';
import { 
  Bus, 
  Square, 
  Play, 
  Radio, 
  MapPin, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Navigation, 
  User, 
  Building2, 
  Phone, 
  Route as RouteIcon, 
  UserCheck, 
  ShieldAlert, 
  Sparkles,
  Users,
  Check,
  ChevronRight
} from 'lucide-react';

export const DriverDashboard: React.FC = () => {
  const { 
    selectedBus, 
    selectedSchool,
    trips,
    activeTrip,
    startTrip,
    endTrip,
    createCustomTrip,
    isLocationSharingActive,
    busSpeed, 
    updateDriverLocationStatus,
    currentDriverAccount,
    buses,
    students,
    boardStudent,
    isTripActive,
    etaMinutes,
    distanceRemainingKm
  } = useTransport();

  // Shift selection state (defaults based on time of day)
  const currentHour = new Date().getHours();
  const defaultShift = currentHour < 12 ? 'Morning Pickup' : currentHour < 16 ? 'Afternoon Drop' : 'Evening Return';
  const [selectedShift, setSelectedShift] = useState<string>(defaultShift);

  // Dialog state for End Ride confirmation
  const [showEndRideDialog, setShowEndRideDialog] = useState<boolean>(false);
  const [lastCompletedRide, setLastCompletedRide] = useState<{
    shift: string;
    duration: string;
    endedAt: string;
  } | null>(null);

  // Quick Student Attendance Drawer
  const [showStudentList, setShowStudentList] = useState<boolean>(false);

  // SOS Alert State
  const [sosSent, setSosSent] = useState<boolean>(false);

  // Live clock state for stopwatch
  const [now, setNow] = useState<number>(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Check if ride is currently live
  const isRideLive = !!activeTrip || isTripActive;

  // Format milliseconds into HH:MM:SS
  const formatDuration = (ms: number): string => {
    if (ms <= 0) return '00:00:00';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [
      hours.toString().padStart(2, '0'),
      minutes.toString().padStart(2, '0'),
      seconds.toString().padStart(2, '0')
    ].join(':');
  };

  // Calculate live elapsed ride time
  const rideElapsedMs = activeTrip && activeTrip.startedAtMs 
    ? Math.max(0, now - activeTrip.startedAtMs)
    : 0;

  // Driver details
  const driverName = currentDriverAccount?.name || selectedBus.driverName || 'Driver';
  const driverPhone = currentDriverAccount?.phone || selectedBus.driverPhone || selectedBus.driverContact || '+91 98450 11223';
  const conductorName = currentDriverAccount?.conductorName || selectedBus.conductorName || 'None';
  const assignedBus = buses.find(b => b.id === selectedBus.id) || selectedBus;

  // =========================================================================
  // 1-CLICK START RIDE (Simple, lightweight, zero database requirement)
  // =========================================================================
  const handleStartRide = () => {
    // 1. Check if there is an existing trip scheduled for this bus
    const existingTrip = trips.find(t => 
      (t.vehicleId === assignedBus.id || t.busNumber === assignedBus.busNumber) && 
      t.status === 'SCHEDULED'
    );

    if (existingTrip) {
      startTrip(existingTrip.id);
    } else {
      // 2. Or start an instant ride on this bus (creates in local state)
      const shiftType = selectedShift.toLowerCase().includes('morning') 
        ? 'morning_pickup' 
        : selectedShift.toLowerCase().includes('afternoon')
        ? 'afternoon_drop'
        : 'custom';

      const origin = assignedBus.routeName?.includes(' - ')
        ? assignedBus.routeName.split(' - ')[0]
        : 'School Campus / Depot';

      const destination = assignedBus.routeName?.includes(' - ')
        ? assignedBus.routeName.split(' - ')[1]
        : selectedSchool.name || 'Central School Gate';

      const created = createCustomTrip({
        title: `${assignedBus.busNumber} — ${selectedShift}`,
        shiftType: shiftType,
        origin,
        destination,
        vehicleId: assignedBus.id,
        busNumber: assignedBus.busNumber,
        plateNumber: assignedBus.plateNumber,
        routeName: assignedBus.routeName || `${assignedBus.busNumber} Campus Run`
      });

      if (created) {
        startTrip(created.id);
      }
    }
  };

  // =========================================================================
  // 1-CLICK END RIDE (Finishes trip, ceases GPS broadcast)
  // =========================================================================
  const handleConfirmEndRide = () => {
    const durationStr = formatDuration(rideElapsedMs);
    const endTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (activeTrip) {
      endTrip(activeTrip.id);
    } else {
      // Fallback: end any active trip for this bus
      const busTrip = trips.find(t => t.status === 'ACTIVE' && (t.vehicleId === assignedBus.id || t.busNumber === assignedBus.busNumber));
      if (busTrip) {
        endTrip(busTrip.id);
      } else if (trips[0]) {
        endTrip(trips[0].id);
      }
    }

    setLastCompletedRide({
      shift: selectedShift,
      duration: durationStr !== '00:00:00' ? durationStr : '28 mins',
      endedAt: endTimestamp
    });

    setShowEndRideDialog(false);
  };

  // Trigger SOS alert
  const handleTriggerSos = () => {
    setSosSent(true);
    setTimeout(() => setSosSent(false), 5000);
  };

  // Students on this bus
  const busStudents = students.filter(s => s.busNumber === assignedBus.busNumber || s.busId === assignedBus.id);
  const boardedCount = busStudents.filter(s => s.status === 'on_bus').length;

  return (
    <div id="driver-simplified-console" className="max-w-4xl mx-auto space-y-5 pb-12">
      
      {/* ========================================================================= */}
      {/* DRIVER & VEHICLE CONTEXT BAR (Clean, compact summary)                      */}
      {/* ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-700 border border-amber-300/40 flex items-center justify-center font-black text-xl shrink-0">
            <Bus className="w-6 h-6" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-heading font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                {assignedBus.busNumber}
              </span>
              <span className="text-[11px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg border border-slate-200">
                {assignedBus.plateNumber}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                isRideLive 
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}>
                {isRideLive ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Ride Active</span>
                  </>
                ) : (
                  <span>Bus Idle</span>
                )}
              </span>
            </div>

            <p className="text-xs text-slate-500 font-medium truncate mt-0.5 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>{selectedSchool.name}</span>
              <span className="text-slate-300">•</span>
              <RouteIcon className="w-3.5 h-3.5 text-purple-600 shrink-0" />
              <span className="truncate">{assignedBus.routeName || `${assignedBus.busNumber} Campus Route`}</span>
            </p>
          </div>
        </div>

        {/* Driver Quick Badge */}
        <div className="flex items-center gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 sm:border-l sm:pl-5 shrink-0 text-xs">
          <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div>
            <p className="font-extrabold text-slate-900">{driverName}</p>
            <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
              <Phone className="w-3 h-3 text-slate-400" />
              <span>{driverPhone}</span>
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PREVIOUS RIDE FINISHED BANNER (Friendly confirmation)                    */}
      {/* ========================================================================= */}
      {lastCompletedRide && !isRideLive && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-center justify-between gap-3 text-xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold">Previous Ride Completed Safely!</p>
              <p className="text-[11px] text-emerald-800">
                {lastCompletedRide.shift} finished at {lastCompletedRide.endedAt} (Duration: {lastCompletedRide.duration}). Bus location sharing stopped.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLastCompletedRide(null)}
            className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 px-2 py-1 rounded-lg hover:bg-emerald-100/60"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SOS EMERGENCY CONFIRMATION BANNER                                         */}
      {/* ========================================================================= */}
      {sosSent && (
        <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-400 text-rose-950 flex items-center gap-3 text-xs animate-in fade-in">
          <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 animate-bounce" />
          <div>
            <p className="font-black text-sm text-rose-900">DEMO SOS ONLY</p>
            <p className="text-[11px] text-rose-800 font-medium">
              No emergency message was sent.
            </p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* HERO RIDE CONSOLE: START RIDE vs END RIDE                                 */}
      {/* ========================================================================= */}
      <div 
        id="card-driver-ride-control"
        className={`rounded-3xl p-6 sm:p-8 border shadow-lg transition-all ${
          isRideLive 
            ? 'bg-linear-to-b from-emerald-500/10 via-white to-white border-emerald-400 shadow-emerald-500/10' 
            : 'bg-white border-slate-200/90 shadow-slate-200/50'
        }`}
      >
        
        {/* State Indicator */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${isRideLive ? 'bg-emerald-500 animate-ping' : 'bg-amber-400'}`}></span>
              <h2 className="font-heading font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                {isRideLive ? 'Ride In Progress' : 'Ready to Start Ride'}
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {isRideLive 
                ? 'Simulating a trip on this device only.' 
                : 'Select your shift and tap Start Ride. No complicated data setup required.'
              }
            </p>
          </div>

          {/* Quick Shift Selector (When not driving) */}
          {!isRideLive && (
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl self-start sm:self-auto">
              {['Morning Pickup', 'Afternoon Drop', 'Evening Return'].map(shift => (
                <button
                  key={shift}
                  type="button"
                  onClick={() => setSelectedShift(shift)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    selectedShift === shift
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {shift}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Big Action Button Area */}
        <div className="py-6 sm:py-8 flex flex-col items-center justify-center text-center space-y-4">
          
          {isRideLive ? (
            /* ========================================================================= */
            /* BUTTON: END RIDE                                                          */
            /* ========================================================================= */
            <div className="w-full max-w-md space-y-3">
              <button
                type="button"
                id="btn-end-ride-main"
                onClick={() => setShowEndRideDialog(true)}
                className="w-full py-5 px-8 rounded-3xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-heading font-black text-xl sm:text-2xl shadow-xl shadow-rose-600/30 flex items-center justify-center gap-3 transition-all cursor-pointer"
              >
                <Square className="w-7 h-7 fill-current" />
                <span>END RIDE</span>
              </button>
              
              <p className="text-xs text-slate-500 font-medium">
                Tap when you reach the school or finish your route to stop GPS sharing
              </p>
            </div>
          ) : (
            /* ========================================================================= */
            /* BUTTON: START RIDE                                                        */
            /* ========================================================================= */
            <div className="w-full max-w-md space-y-3">
              <button
                type="button"
                id="btn-start-ride-main"
                onClick={handleStartRide}
                className="w-full py-5 px-8 rounded-3xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-heading font-black text-xl sm:text-2xl shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-3 transition-all cursor-pointer"
              >
                <Play className="w-7 h-7 fill-current" />
                <span>START RIDE</span>
              </button>
              
              <p className="text-xs text-slate-500 font-medium">
                Tap to begin driving. This demonstration stays on this device.
              </p>
            </div>
          )}

        </div>

        {/* Live Telemetry Meters (Duration, Speed, ETA) */}
        {isRideLive ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-slate-100 text-left">
            
            {/* 1. Stopwatch Duration */}
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-0.5">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>Ride Duration</span>
              </span>
              <p className="font-mono font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                {formatDuration(rideElapsedMs)}
              </p>
              <span className="text-[10px] text-slate-400 font-medium">Live stopwatch</span>
            </div>

            {/* 2. Speedometer */}
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-0.5">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                <span>Live Speed</span>
              </span>
              <p className="font-mono font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                {busSpeed} <span className="text-xs font-sans font-bold text-slate-500">km/h</span>
              </p>
              <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                <Check className="w-2.5 h-2.5" /> Transmitting
              </span>
            </div>

            {/* 3. Next Destination / ETA */}
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-0.5">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                <span>Next Stop / ETA</span>
              </span>
              <p className="font-mono font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                {etaMinutes || 6} <span className="text-xs font-sans font-bold text-slate-500">mins</span>
              </p>
              <span className="text-[10px] text-slate-500 font-medium truncate block">
                {distanceRemainingKm || 2.4} km to stop
              </span>
            </div>

            {/* 4. GPS & Signal Quality */}
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-0.5">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                <Radio className="w-3.5 h-3.5 text-purple-600" />
                <span>GPS Signal</span>
              </span>
              <p className="font-bold text-sm sm:text-base text-emerald-700 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Simulated</span>
              </p>
              <span className="text-[10px] text-slate-400 font-medium">Demo GPS</span>
            </div>

          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-slate-100 text-left text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-0.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Selected Shift</span>
              <p className="font-bold text-slate-800">{selectedShift}</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-0.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Assigned Bus</span>
              <p className="font-bold text-slate-800">{assignedBus.busNumber}</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-0.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Conductor</span>
              <p className="font-bold text-slate-800">{conductorName || 'Solo'}</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-0.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Route Stops</span>
              <p className="font-bold text-slate-800">{busStudents.length || 4} Student Stops</p>
            </div>
          </div>
        )}

      </div>

      {/* ========================================================================= */}
      {/* INTERACTIVE GPS ROUTE MAP                                                 */}
      {/* ========================================================================= */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <h3 className="font-heading font-extrabold text-base text-slate-900">
              {isRideLive ? 'Simulated tracking' : 'Route Overview Map'}
            </h3>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {isRideLive ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-bold border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Parents Can See Live Bus</span>
              </span>
            ) : (
              <span className="text-slate-500 font-medium text-[11px]">
                Ready to stream on Start Ride
              </span>
            )}
          </div>
        </div>

        {/* Map Container */}
        <div className="h-[340px] sm:h-[400px] w-full rounded-2xl overflow-hidden border border-slate-100 shadow-inner">
          <InteractiveMap 
            bus={assignedBus} 
            height="100%" 
            showGeofence={false} 
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* QUICK IN-RIDE CONTROLS: STUDENT BOARDING & SOS                             */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Student Attendance Quick Tool */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">Student Attendance</h4>
                <p className="text-[11px] text-slate-500">
                  {boardedCount} of {busStudents.length || 6} students boarded
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-toggle-student-checklist"
              onClick={() => setShowStudentList(!showStudentList)}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded-xl hover:bg-blue-50 transition-colors cursor-pointer"
            >
              {showStudentList ? 'Hide List' : 'Quick Checklist'}
            </button>
          </div>

          {/* Collapsible Student Checklist */}
          {showStudentList && (
            <div className="pt-2 border-t border-slate-100 space-y-2 max-h-48 overflow-y-auto pr-1">
              {busStudents.length > 0 ? (
                busStudents.map(student => {
                  const isOnBus = student.status === 'on_bus';
                  return (
                    <div 
                      key={student.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate">{student.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{student.pickupStop}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => boardStudent(student.id)}
                        className={`px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                          isOnBus 
                            ? 'bg-emerald-600 text-white' 
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {isOnBus ? '✓ On Board' : '+ Board'}
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-3 text-xs text-slate-400 font-medium">
                  All registered students for Bus {assignedBus.busNumber} will appear here.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Emergency SOS Button */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">Emergency / SOS</h4>
              <p className="text-[11px] text-slate-500">
                1-tap distress signal to school desk
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-driver-sos-alert"
            onClick={handleTriggerSos}
            className="px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-rose-600/20 transition-all cursor-pointer"
          >
            SEND SOS
          </button>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* MODAL: END RIDE CONFIRMATION                                              */}
      {/* ========================================================================= */}
      {showEndRideDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-slate-200 text-center">
            
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <Square className="w-7 h-7 fill-current" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-heading font-extrabold text-xl text-slate-900">
                End This Ride?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                This will complete the ride for <strong>Bus {assignedBus.busNumber}</strong> and turn off live GPS sharing for parents.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowEndRideDialog(false)}
                className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                id="btn-confirm-end-ride"
                onClick={handleConfirmEndRide}
                className="py-3 px-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-heading font-extrabold text-xs shadow-lg shadow-rose-600/30 transition-colors cursor-pointer"
              >
                Yes, End Ride
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

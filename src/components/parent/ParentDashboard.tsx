import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { InteractiveMap } from '../common/InteractiveMap';
import { 
  Bus, 
  MapPin, 
  Phone, 
  Clock, 
  ShieldCheck, 
  User, 
  ChevronRight, 
  AlertCircle, 
  CalendarX, 
  Share2, 
  Sparkles, 
  CheckCircle2, 
  Compass, 
  Radio,
  FileText
} from 'lucide-react';

export const ParentDashboard: React.FC = () => {
  const { 
    students, 
    selectedBus, 
    stops, 
    driver, 
    etaMinutes, 
    busSpeed, 
    distanceRemainingKm, 
    setActiveTab,
    triggerSimulatedGeofence,
    triggerSimulatedDelay,
    boardStudent
  } = useTransport();

  const student = students[0]; // Leo Jenkins
  const [showAbsenceModal, setShowAbsenceModal] = useState(false);
  const [absenceSubmitted, setAbsenceSubmitted] = useState(false);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner Alert / Geofence Status */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-200">Morning Route Live</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight">
              {selectedBus.busNumber} is En Route to <span className="text-amber-300">HSR Layout (Stop #3)</span>
            </h1>
            <p className="text-blue-100 text-sm mt-1 max-w-2xl">
              {student.name}'s assigned bus is currently <strong className="text-white">{distanceRemainingKm} km away</strong> travelling at <strong className="text-white">{busSpeed} km/h</strong>.
            </p>
          </div>

          {/* Large Live ETA Counter */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex flex-col items-center justify-center min-w-[150px] shrink-0">
            <span className="text-[11px] font-bold text-blue-200 uppercase tracking-wider">Estimated Arrival</span>
            <div className="flex items-baseline gap-1 my-0.5">
              <span className="font-heading font-extrabold text-4xl text-amber-300">{etaMinutes}</span>
              <span className="text-sm font-bold text-white">MINS</span>
            </div>
            <span className="text-[10px] text-emerald-300 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> On Schedule (07:45 AM)
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Student & Bus Telematics Card + Live Mini-Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Student Card & Assigned Driver */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Student Profile Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img 
                  src={student.photoUrl} 
                  alt={student.name} 
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-blue-500/20 shadow-xs"
                />
                <div>
                  <h3 className="font-heading font-bold text-lg text-slate-900">{student.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">{student.grade}</p>
                  <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {student.schoolName}
                  </span>
                </div>
              </div>

              {/* Attendance Status Badge */}
              <div className="text-right">
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                  student.status === 'on_bus' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                  student.status === 'boarding' ? 'bg-amber-100 text-amber-800 border border-amber-200 animate-pulse' :
                  'bg-slate-100 text-slate-700'
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                  {student.status === 'on_bus' ? 'Onboarded' : student.status === 'boarding' ? 'Boarding Stop #4' : 'Awaiting Bus'}
                </span>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">{student.nfcTagId}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-medium text-[11px]">Seat Assignment</p>
                <p className="font-bold text-slate-800 mt-0.5">{student.seatNumber}</p>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-medium text-[11px]">Pickup Stop</p>
                <p className="font-bold text-slate-800 mt-0.5 truncate">{student.stopName}</p>
              </div>
            </div>

            <button
              onClick={() => boardStudent(student.id)}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <Radio className="w-3.5 h-3.5 text-blue-400" />
              <span>Simulate NFC Tap Onboard</span>
            </button>
          </div>

          {/* Assigned Driver & Bus Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bus className="w-5 h-5 text-blue-600" />
                <h4 className="font-heading font-bold text-slate-900">{selectedBus.busNumber} Details</h4>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {selectedBus.plateNumber}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img 
                  src={driver.photoUrl} 
                  alt={driver.name} 
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-slate-100"
                />
                <div>
                  <p className="font-bold text-sm text-slate-900">{driver.name}</p>
                  <p className="text-xs text-slate-500 font-medium">{driver.experienceYears} Years Certified Driver</p>
                  <div className="flex items-center gap-1 mt-0.5 text-amber-500 text-xs font-bold">
                    <span>★ {driver.rating} Rating</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-500 font-normal">{driver.tripsCompleted} Trips</span>
                  </div>
                </div>
              </div>

              <a 
                href={`tel:${driver.phone}`}
                className="p-3 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors flex items-center justify-center shadow-2xs"
                title="Call Driver"
              >
                <Phone className="w-5 h-5" />
              </a>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-2 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Bus Model:</span>
                <span className="font-semibold text-slate-800">{selectedBus.model}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fuel Telematics:</span>
                <span className="font-semibold text-emerald-600">{selectedBus.fuelPercent}% Tank Remaining</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Occupancy:</span>
                <span className="font-semibold text-slate-800">{selectedBus.occupancy} / {selectedBus.capacity} Students</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-3">
            <h4 className="font-heading font-bold text-sm text-slate-900 mb-2">Quick Actions</h4>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setShowAbsenceModal(true)}
                className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-2 transition-colors text-left"
              >
                <CalendarX className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Notify Absence</span>
              </button>

              <button
                onClick={() => setActiveTab('nearby')}
                className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-2 transition-colors text-left"
              >
                <Bus className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Request Shuttle</span>
              </button>

              <button
                onClick={triggerSimulatedGeofence}
                className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-2 transition-colors text-left"
              >
                <Radio className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Test Geofence</span>
              </button>

              <button
                onClick={() => setActiveTab('tracking')}
                className="p-3 rounded-xl border border-slate-200 hover:bg-blue-50 hover:border-blue-200 text-blue-700 text-xs font-semibold flex items-center gap-2 transition-colors text-left"
              >
                <Compass className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Full Screen Map</span>
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Mini Interactive Map & Trip Timeline */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Mini Interactive Map Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3">
            <div className="flex items-center justify-between px-2">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-900">Live GPS Tracker</h3>
                <p className="text-xs text-slate-500">Real-time bus telematics & 500m geofence radius</p>
              </div>

              <button
                onClick={() => setActiveTab('tracking')}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <span>Full Interactive Map</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Map Canvas Component */}
            <div className="h-[380px] w-full rounded-xl overflow-hidden">
              <InteractiveMap bus={selectedBus} stops={stops} height="100%" />
            </div>
          </div>

          {/* Today's Route Path Journey Progress */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-900">Live Route Progress</h3>
                <p className="text-xs text-slate-500">{selectedBus.routeName}</p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                In Transit
              </span>
            </div>

            {/* Visual Route Path Line Indicator */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-slate-700 text-white text-[8px] flex items-center justify-center font-extrabold">A</span>
                  <span>Silk Board Depot (Origin)</span>
                </div>
                <div className="flex items-center gap-1.5 text-blue-700">
                  <span>ABC School Campus</span>
                  <span className="w-3 h-3 rounded-full bg-blue-600 text-white text-[8px] flex items-center justify-center font-extrabold">B</span>
                </div>
              </div>

              {/* Progress Bar (Grey = Travelled, Blue = Remaining) */}
              <div className="relative h-3 w-full bg-slate-200 rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-slate-500 transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(10, 100 - (distanceRemainingKm / 12.4) * 100))}%` }}
                />
                <div 
                  className="h-full bg-blue-600 transition-all duration-500 animate-pulse" 
                  style={{ width: `${Math.max(0, 100 - Math.min(100, Math.max(10, 100 - (distanceRemainingKm / 12.4) * 100)))}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-500"></span>
                  Completed: <strong>{(12.4 - distanceRemainingKm).toFixed(1)} km</strong>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  Remaining: <strong className="text-blue-600">{distanceRemainingKm} km</strong>
                </span>
              </div>
            </div>

            {/* Telematics Metrics */}
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-slate-400 text-[10px] block font-semibold">Speed</span>
                <span className="font-heading font-extrabold text-sm text-slate-900">{busSpeed} km/h</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-slate-400 text-[10px] block font-semibold">ETA</span>
                <span className="font-heading font-extrabold text-sm text-emerald-600">~{etaMinutes} mins</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-slate-400 text-[10px] block font-semibold">Total Path</span>
                <span className="font-heading font-extrabold text-sm text-blue-600">12.4 km</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Notify Absence Modal */}
      {showAbsenceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-heading font-bold text-lg text-slate-900">Report Student Absence</h3>
              <button onClick={() => setShowAbsenceModal(false)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            {absenceSubmitted ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl">✓</div>
                <h4 className="font-bold text-slate-900">Absence Notified Successfully</h4>
                <p className="text-xs text-slate-500">Driver {driver.name} and {student.schoolName} admin have been updated via WhatsApp/SMS.</p>
                <button
                  onClick={() => {
                    setAbsenceSubmitted(false);
                    setShowAbsenceModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Select Student</label>
                  <input type="text" value={`${student.name} (${student.grade})`} disabled className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold" />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Absence Date</label>
                  <input type="date" defaultValue="2026-08-02" className="w-full p-2.5 rounded-xl border border-slate-200" />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Reason (Optional)</label>
                  <textarea placeholder="Medical appointment, family leave, etc." rows={3} className="w-full p-2.5 rounded-xl border border-slate-200" />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button onClick={() => setShowAbsenceModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600">Cancel</button>
                  <button onClick={() => setAbsenceSubmitted(true)} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold shadow-xs">Submit Notice</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

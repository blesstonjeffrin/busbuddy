import React from 'react';
import { useTransport } from '../../context/TransportContext';
import { 
  Bus, 
  Calendar, 
  Clock, 
  MapPin, 
  Gauge, 
  Users, 
  CheckCircle2, 
  ArrowLeft, 
  Download 
} from 'lucide-react';

export const DriverTripHistory: React.FC = () => {
  const { driverTrips, currentDriverAccount, setActiveTab } = useTransport();

  const myTrips = driverTrips.filter(t => t.driverId === currentDriverAccount?.id || !t.driverId);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs flex items-center gap-1.5 shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-heading font-extrabold text-2xl text-slate-900">
              Driver Route & Trip Logs
            </h1>
            <p className="text-xs text-slate-500">
              Trip telemetry records and performance history for <strong className="text-slate-800">{currentDriverAccount?.name}</strong>
            </p>
          </div>
        </div>

        <button 
          onClick={() => alert('Exporting Driver Telematics Log as CSV...')}
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-xs flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Export Logs</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-slate-400 text-[10px] font-bold uppercase">Total Completed</span>
          <p className="text-2xl font-extrabold text-slate-900">{currentDriverAccount?.tripsCompleted || 420}</p>
          <span className="text-[10px] text-emerald-600 font-semibold">100% On-Time Log</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-slate-400 text-[10px] font-bold uppercase">Average Speed</span>
          <p className="text-2xl font-extrabold text-blue-600">32.8 <span className="text-xs font-normal">km/h</span></p>
          <span className="text-[10px] text-slate-500 font-semibold">Safe zone compliant</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-slate-400 text-[10px] font-bold uppercase">Safety Score</span>
          <p className="text-2xl font-extrabold text-emerald-600">98 / 100</p>
          <span className="text-[10px] text-emerald-600 font-semibold">Zero incidents logged</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-slate-400 text-[10px] font-bold uppercase">Parent Rating</span>
          <p className="text-2xl font-extrabold text-amber-500">{currentDriverAccount?.rating || 4.9} ⭐</p>
          <span className="text-[10px] text-slate-500 font-semibold">Verified feedback</span>
        </div>
      </div>

      {/* Trip Records Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-heading font-bold text-sm text-slate-900">Recent Route Trips</h3>
          <span className="text-xs text-slate-500">{myTrips.length} Recorded Trips</span>
        </div>

        <div className="divide-y divide-slate-100">
          {myTrips.map((trip) => (
            <div key={trip.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center font-bold text-lg shrink-0">
                  🚌
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-heading font-extrabold text-base text-slate-900">
                      Bus {trip.busNumber}
                    </h4>
                    <span className="text-[10px] font-mono text-slate-400">#{trip.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      trip.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {trip.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-semibold mt-0.5">{trip.routeName}</p>
                  
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {trip.date}
                    </span>
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {trip.startTime} {trip.endTime ? `→ ${trip.endTime}` : '(Active)'}
                    </span>
                    {trip.durationMinutes && (
                      <span className="font-bold text-slate-700">
                        {trip.durationMinutes} mins
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex sm:flex-col items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 text-right text-xs">
                <div className="flex items-center gap-1 text-blue-600 font-bold">
                  <Users className="w-4 h-4" />
                  <span>{trip.studentsCount} Students Boarded</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Avg Speed: {trip.avgSpeedKmH} km/h</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

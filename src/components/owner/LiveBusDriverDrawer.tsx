import React from 'react';
import type { Bus, Driver } from '../../types';
import { 
  X, 
  Phone, 
  ShieldCheck, 
  AlertTriangle, 
  Navigation, 
  Radio, 
  Battery, 
  Gauge, 
  MapPin, 
  Clock, 
  Building2, 
  UserCheck, 
  Activity, 
  RotateCw,
  ExternalLink,
  Bus as BusIcon
} from 'lucide-react';

interface LiveBusDriverDrawerProps {
  bus: Bus | null;
  driver?: Driver | null;
  onClose: () => void;
}

export const LiveBusDriverDrawer: React.FC<LiveBusDriverDrawerProps> = ({ bus, driver, onClose }) => {
  if (!bus) return null;

  const currentDriverName = driver?.name || bus.driverName;
  const currentDriverPhone = driver?.phone || bus.driverPhone;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">
        
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-white shadow-md">
              <BusIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-extrabold text-base text-white">{bus.busNumber}</h3>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider ${
                  bus.status === 'on_route' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                  bus.status === 'sos' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                  bus.status === 'delayed' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                  'bg-slate-700 text-slate-300'
                }`}>
                  {bus.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{bus.plateNumber} • {bus.model}</p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* Driver Profile Card */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Assigned Driver</span>
              <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Safety Score 98/100
              </span>
            </div>

            <div className="flex items-center gap-3">
              <img 
                src={driver?.photoUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200'} 
                alt={currentDriverName}
                className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-200 shadow-sm"
              />
              <div className="flex-1">
                <h4 className="font-bold text-sm text-slate-900">{currentDriverName}</h4>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Lic: {driver?.licenseNumber || 'HMV-KA-2018-892104'}</p>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-600">
                  <span>★ {driver?.rating || 4.96} Rating</span>
                  <span>•</span>
                  <span>{driver?.tripsCompleted || 1840} Trips Completed</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <a 
                href={`tel:${currentDriverPhone}`}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Driver</span>
              </a>

              <button 
                onClick={() => alert(`Demo only. No GPS request was sent.`)}
                className="px-3 py-2 bg-white text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-xl font-bold text-xs flex items-center gap-1 transition-all"
              >
                <Radio className="w-3.5 h-3.5 text-blue-600" />
                <span>Ping GPS</span>
              </button>
            </div>
          </div>

          {/* Telematics Real-Time HUD */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Live Telematics HUD</h4>
            
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-slate-900 text-white p-3 rounded-2xl border border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Speed</span>
                <span className="font-heading font-extrabold text-lg text-amber-400">{bus.speedKmH}</span>
                <span className="text-[10px] text-slate-400 block">km/h</span>
              </div>

              <div className="bg-slate-900 text-white p-3 rounded-2xl border border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Occupancy</span>
                <span className="font-heading font-extrabold text-lg text-emerald-400">{bus.occupancy}/{bus.capacity}</span>
                <span className="text-[10px] text-slate-400 block">Students</span>
              </div>

              <div className="bg-slate-900 text-white p-3 rounded-2xl border border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Battery/Fuel</span>
                <span className="font-heading font-extrabold text-lg text-blue-400">{bus.fuelPercent}%</span>
                <span className="text-[10px] text-slate-400 block">Health OK</span>
              </div>
            </div>
          </div>

          {/* Route & School Info */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                <Building2 className="w-4 h-4 text-purple-600" />
                <span>{bus.schoolName}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">ID: {bus.id}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Route Assigned:</span>
                <span className="font-bold text-slate-900">{bus.routeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Upcoming Stop:</span>
                <span className="font-bold text-blue-600">{bus.nextStopName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ETA to Stop:</span>
                <span className="font-bold text-emerald-600">{bus.etaMinutes} Mins ({bus.distanceRemainingKm} km)</span>
              </div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-500">GPS Coordinates:</span>
                <span className="text-slate-700">{bus.currentLat.toFixed(4)}, {bus.currentLng.toFixed(4)}</span>
              </div>
            </div>
          </div>

          {/* Emergency & Maintenance Log */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>Safety & Compliance Verification</span>
            </div>
            <p className="text-xs text-amber-800">
              Fitness Certificate valid through Dec 2026. Speed governor capped at 40 km/h. Dual CCTV camera feed active.
            </p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center gap-2">
          <button 
            onClick={() => alert(`Remote Diagnostic Override dispatched for ${bus.busNumber}`)}
            className="flex-1 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-1.5"
          >
            <Activity className="w-4 h-4 text-amber-400" />
            <span>Remote Telematics Override</span>
          </button>
        </div>

      </div>
    </div>
  );
};

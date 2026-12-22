import React, { useState } from 'react';
import { Bus as BusType } from '../../types';
import { 
  X, 
  Bus, 
  User, 
  Phone, 
  MapPin, 
  Navigation, 
  Gauge, 
  Flame, 
  ShieldCheck, 
  Activity, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Radio, 
  Layers,
  Wrench
} from 'lucide-react';

interface BusDetailsDrawerProps {
  bus: BusType | null;
  onClose: () => void;
}

export const BusDetailsDrawer: React.FC<BusDetailsDrawerProps> = ({
  bus,
  onClose
}) => {
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  if (!bus) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'on_route':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            On Route
          </span>
        );
      case 'delayed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            Delayed
          </span>
        );
      case 'sos':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            Emergency SOS
          </span>
        );
      case 'idle':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            Available / Idle
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      
      {/* Overlay Background Click to Dismiss */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Body */}
      <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-extrabold text-xl shrink-0">
              🚌
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-extrabold text-lg text-slate-900">
                  {bus.busNumber}
                </h3>
                {getStatusBadge(bus.status)}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Plate: <span className="font-mono font-semibold text-slate-700">{bus.plateNumber}</span> • {bus.model}
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-800 text-xs">
          
          {/* Section 1: FLEET & CAPACITY SUMMARY */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Vehicle & Capacity Overview
            </h4>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Seating Occupancy</span>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {bus.occupancy} / {bus.capacity} Seats ({Math.round((bus.occupancy / bus.capacity) * 100)}%)
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Vehicle Model</span>
                  <p className="font-bold text-slate-900 mt-0.5">{bus.model}</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-600 h-full rounded-full transition-all" 
                    style={{ width: `${(bus.occupancy / bus.capacity) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-500 block text-right">
                  {bus.capacity - bus.occupancy} seats available
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: DRIVER ASSIGNMENT */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Assigned Driver
            </h4>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center font-bold text-slate-700">
                    <User className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">{bus.driverName || 'Unassigned'}</h5>
                    <p className="text-slate-500 text-[11px]">{bus.driverPhone || 'No contact on file'}</p>
                  </div>
                </div>

                {bus.driverPhone && (
                  <a
                    href={`tel:${bus.driverPhone}`}
                    className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                    title="Call Driver"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: ACTIVE ROUTE & CURRENT PROGRESS */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Active Route & Destination
            </h4>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block">Assigned Route</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">{bus.routeName}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Approaching Stop</span>
                  <p className="font-bold text-amber-700 mt-0.5">{bus.nextStopName}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Estimated Arrival</span>
                  <p className="font-bold text-emerald-600 mt-0.5">
                    {bus.etaMinutes > 0 ? `${bus.etaMinutes} mins` : 'Arrived at destination'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: LIVE TELEMATICS & HEALTH */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Live Telematics & Sensors
            </h4>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Live Speed</span>
                <span className="font-extrabold text-blue-600 text-base mt-0.5 block">{bus.speedKmH} km/h</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Fuel Level</span>
                <span className="font-extrabold text-emerald-600 text-base mt-0.5 block">{bus.fuelPercent}%</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Engine Temp</span>
                <span className="font-extrabold text-slate-800 text-base mt-0.5 block">{bus.engineTempC}°C</span>
              </div>
            </div>
          </div>

          {/* Section 5: TECHNICAL & TELEMATICS METADATA (PROGRESSIVE DISCLOSURE) */}
          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
              className="w-full flex items-center justify-between py-2 text-slate-500 hover:text-slate-800 text-xs font-bold transition-colors"
            >
              <span>Technical & Device Identifiers</span>
              {showTechnicalDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showTechnicalDetails && (
              <div className="mt-2 bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-[11px] text-slate-600 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400">Internal Bus ID:</span>
                  <span className="font-bold text-slate-800">{bus.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">OBD-II Telematics Gateway:</span>
                  <span className="font-bold text-slate-800">OBD-TEL-2026-X9</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">GPS Coordinates:</span>
                  <span className="text-slate-800">{bus.currentLat.toFixed(4)}, {bus.currentLng.toFixed(4)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Telemetry Frequency:</span>
                  <span className="text-slate-800">Every 4 Seconds (High Precision)</span>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors"
          >
            Close
          </button>

          <span className="text-[11px] text-slate-500 font-medium">
            Last Updated: {bus.lastUpdated || 'Just now'}
          </span>
        </div>

      </div>

    </div>
  );
};

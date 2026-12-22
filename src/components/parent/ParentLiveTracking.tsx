import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { InteractiveMap } from '../common/InteractiveMap';
import { 
  Bus, 
  Phone, 
  Radio
} from 'lucide-react';

export const ParentLiveTracking: React.FC = () => {
  const { 
    selectedBus, 
    buses,
    stops, 
    driver, 
    etaMinutes, 
    busSpeed, 
    distanceRemainingKm,
    trafficCondition,
    setSelectedBusId
  } = useTransport();

  const [showAllNearbyBuses, setShowAllNearbyBuses] = useState(true);

  return (
    <div className="space-y-4 pb-8">
      
      {/* Top Header & Nearby Bus Toggle */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <h2 className="font-heading font-extrabold text-lg text-slate-900">
              Live Bus Location
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Tracking {selectedBus.busNumber} ({selectedBus.routeName})
          </p>
        </div>

        <button
          onClick={() => setShowAllNearbyBuses(!showAllNearbyBuses)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            showAllNearbyBuses 
              ? 'bg-blue-600 text-white shadow-xs' 
              : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>{showAllNearbyBuses ? 'Showing All Nearby Buses' : 'Show All Nearby Buses'}</span>
        </button>
      </div>

      {/* Main Map Container */}
      <div className="relative w-full h-[580px] rounded-2xl overflow-hidden border border-slate-200 shadow-md">
        
        {/* Leaflet Map Canvas */}
        <InteractiveMap 
          bus={selectedBus} 
          allBuses={showAllNearbyBuses ? buses : undefined}
          stops={stops} 
          height="100%" 
          showTraffic={trafficCondition !== 'low'} 
          showGeofence={true}
          onBusSelect={(b) => setSelectedBusId(b.id)}
        />

        {/* Floating Telematics HUD (Top-Left) */}
        <div className="absolute top-2 left-2 right-2 sm:right-auto sm:top-4 sm:left-4 z-20 sm:max-w-xs w-auto bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-3 sm:p-3.5 border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-heading font-extrabold text-xs tracking-tight">{selectedBus.busNumber} Status</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              GPS ACTIVE
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-800/80 p-2 rounded-xl border border-slate-700/60">
              <span className="text-[10px] text-slate-400 font-semibold block">Speed</span>
              <span className="font-heading font-extrabold text-xs sm:text-base text-amber-400">{busSpeed} km/h</span>
            </div>

            <div className="bg-slate-800/80 p-2 rounded-xl border border-slate-700/60">
              <span className="text-[10px] text-slate-400 font-semibold block">ETA</span>
              <span className="font-heading font-extrabold text-xs sm:text-base text-emerald-400">{etaMinutes} mins</span>
            </div>

            <div className="bg-slate-800/80 p-2 rounded-xl border border-slate-700/60">
              <span className="text-[10px] text-slate-400 font-semibold block">Distance</span>
              <span className="font-heading font-extrabold text-xs sm:text-base text-blue-400">{distanceRemainingKm} km</span>
            </div>
          </div>
        </div>

        {/* Floating Driver Card (Bottom-Left) */}
        <div className="absolute bottom-2 left-2 right-2 sm:right-auto sm:bottom-4 sm:left-4 z-20 sm:max-w-xs w-auto bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 border border-slate-200 shadow-xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img 
              src={driver.photoUrl} 
              alt={driver.name} 
              className="w-9 h-9 rounded-xl object-cover ring-2 ring-slate-100"
            />
            <div>
              <p className="font-bold text-xs text-slate-900">{driver.name}</p>
              <p className="text-[11px] text-slate-500">{selectedBus.busNumber} • {selectedBus.plateNumber}</p>
            </div>
          </div>

          <a 
            href={`tel:${driver.phone}`} 
            className="p-2 rounded-xl bg-blue-600 text-white font-semibold text-xs flex items-center gap-1 shadow-xs hover:bg-blue-700 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call</span>
          </a>
        </div>

        {/* Route Journey Path Status (Bottom-Right) */}
        <div className="absolute bottom-4 right-4 z-20 hidden sm:block max-w-xs w-full bg-white/95 backdrop-blur-md rounded-2xl p-3.5 border border-slate-200 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
            <h4 className="font-heading font-bold text-xs text-slate-900">Live Route Path</h4>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
              12.4 km Corridor
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
                <span>Completed Path:</span>
              </span>
              <strong className="text-slate-800">{(12.4 - distanceRemainingKm).toFixed(1)} km</strong>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
                <span>Remaining Ahead:</span>
              </span>
              <strong className="text-blue-600">{distanceRemainingKm} km</strong>
            </div>

            {/* Path Progress Bar */}
            <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden flex">
              <div 
                className="h-full bg-slate-500" 
                style={{ width: `${Math.min(100, Math.max(10, 100 - (distanceRemainingKm / 12.4) * 100))}%` }}
              />
              <div 
                className="h-full bg-blue-600" 
                style={{ width: `${Math.max(0, 100 - Math.min(100, Math.max(10, 100 - (distanceRemainingKm / 12.4) * 100)))}%` }}
              />
            </div>

            <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
              <span>Depot Origin</span>
              <span>School Gate #2</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};


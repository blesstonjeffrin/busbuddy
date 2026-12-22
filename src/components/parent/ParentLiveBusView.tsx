import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { InteractiveMap } from '../common/InteractiveMap';
import { 
  Bus as BusIcon, 
  Phone, 
  User, 
  Gauge, 
  Clock, 
  Navigation2, 
  Radio, 
  LogOut, 
  RotateCcw,
  Sparkles,
  ExternalLink,
  X,
  ShieldCheck
} from 'lucide-react';

export const ParentLiveBusView: React.FC = () => {
  const { 
    selectedBus, 
    selectedSchool, 
    busSpeed, 
    etaMinutes, 
    distanceRemainingKm,
    resetTransportUserSession,
    setActiveTab,
    logoutUser,
    advertisements,
    dismissedAdIds,
    recordAdClick,
    dismissAd
  } = useTransport();

  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);

  // Filter active published advertisements for parents
  const activeAds = advertisements.filter(
    ad => ad.status === 'published' && !dismissedAdIds.includes(ad.id)
  );
  const currentAd = activeAds.length > 0 ? activeAds[0] : null;

  // Driver & Conductor Information (Specific to this selected bus only)
  const driverName = selectedBus.driverName && selectedBus.driverName !== 'Unassigned' 
    ? selectedBus.driverName 
    : 'Ramesh Kumar';
  const driverPhone = selectedBus.driverPhone || '+91 98450 11223';

  const conductorName = 'Manoj Singh';
  const conductorPhone = '+91 98450 44556';

  const handleCall = (phoneNumber: string) => {
    window.open(`tel:${phoneNumber}`, '_self');
  };

  const handleResetAccess = () => {
    resetTransportUserSession();
  };

  return (
    <div id="parent-live-bus-view" className="space-y-4 max-w-5xl mx-auto pb-10">
      
      {/* Top Banner / Header Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md shadow-blue-600/20 shrink-0">
            <BusIcon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-heading text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {selectedBus.busNumber.toUpperCase().startsWith('BUS') ? selectedBus.busNumber.toUpperCase() : `BUS ${selectedBus.busNumber.toUpperCase()}`}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>DEMO</span>
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 truncate mt-0.5">
              {selectedSchool?.name || selectedBus.schoolName || 'School Transportation'}
            </p>
          </div>
        </div>

        {/* Nearby Buses Radar & Reset / Switch Bus Actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
          <button
            type="button"
            id="btn-view-nearby-buses"
            onClick={() => setActiveTab('nearby')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer shadow-2xs"
            title="View all buses traveling near your location"
          >
            <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>Nearby Buses Radar</span>
          </button>

          <button
            type="button"
            id="btn-reset-access"
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
            title="Log out and change your authorized bus"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset / Change Bus</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal for Resetting Access */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 text-center animate-scale-up">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-heading font-black text-lg text-slate-900">Change Assigned Bus?</h3>
              <p className="text-xs text-slate-500 font-medium">
                This will clear your saved authorization for <strong>{selectedBus.busNumber}</strong> and return to the School & Bus setup screen.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetAccess}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm"
              >
                Reset Access
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Map Section */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col">
        
        {/* Map Header Status Strip */}
        <div className="bg-slate-900 text-white px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold tracking-wide">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>SIMULATED GPS TELEMETRY</span>
          </div>
        </div>

        {/* Map Canvas (No stops, No other buses) */}
        <div className="h-[420px] sm:h-[480px] w-full relative">
          <InteractiveMap
            bus={selectedBus}
            showGeofence={false}
            stops={[]}
            allBuses={undefined}
            height="100%"
          />
        </div>

        {/* Telematics Bar Below Map */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 bg-slate-50 border-t border-slate-200 text-center py-3.5 px-2">
          <div className="space-y-0.5">
            <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center justify-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-blue-600" />
              <span>Speed</span>
            </p>
            <p className="text-base sm:text-lg font-black text-slate-900 font-heading">
              {busSpeed > 0 ? `${busSpeed} km/h` : 'Stopped'}
            </p>
          </div>

          <div className="space-y-0.5">
            <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 text-emerald-600" />
              <span>Est. Arrival</span>
            </p>
            <p className="text-base sm:text-lg font-black text-slate-900 font-heading">
              ~{etaMinutes} mins
            </p>
          </div>

          <div className="space-y-0.5">
            <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center justify-center gap-1">
              <Navigation2 className="w-3.5 h-3.5 text-purple-600" />
              <span>Remaining</span>
            </p>
            <p className="text-base sm:text-lg font-black text-slate-900 font-heading">
              {distanceRemainingKm} km
            </p>
          </div>
        </div>
      </div>

      {/* Driver & Conductor Contacts (For this bus ONLY) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        
        {/* Driver Contact Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center font-bold shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                Assigned Driver
              </span>
              <p className="font-heading font-black text-slate-900 text-sm truncate mt-1">
                {driverName}
              </p>
              <p className="text-xs font-semibold text-slate-500 truncate">
                {driverPhone}
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-call-driver"
            onClick={() => handleCall(driverPhone)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call</span>
          </button>
        </div>

        {/* Conductor Contact Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                Bus Conductor
              </span>
              <p className="font-heading font-black text-slate-900 text-sm truncate mt-1">
                {conductorName}
              </p>
              <p className="text-xs font-semibold text-slate-500 truncate">
                {conductorPhone}
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-call-conductor"
            onClick={() => handleCall(conductorPhone)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call</span>
          </button>
        </div>

      </div>

      {/* Sponsored Partner Advertisement (Optional, if published) */}
      {currentAd && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-3xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-blue-200/70 text-blue-800 px-2 py-0.5 rounded-full">
                  Sponsored Partner
                </span>
                <span className="text-xs font-extrabold text-slate-900 truncate">
                  {currentAd.title}
                </span>
              </div>
              {currentAd.description && (
                <p className="text-xs text-slate-600 font-medium truncate mt-0.5">
                  {currentAd.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <a
              href={currentAd.destinationUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => recordAdClick(currentAd.id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
            >
              <span>{currentAd.buttonText || 'Learn More'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => dismissAd(currentAd.id)}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-white/60 transition-colors"
              title="Dismiss ad"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

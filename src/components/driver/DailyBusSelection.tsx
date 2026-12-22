import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { Bus as BusType } from '../../types';
import { 
  Bus, 
  MapPin, 
  Users, 
  Fuel, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Compass, 
  ShieldCheck, 
  Clock, 
  Navigation,
  Sparkles,
  Info
} from 'lucide-react';

interface DailyBusSelectionProps {
  onBusConfirmed?: () => void;
}

export const DailyBusSelection: React.FC<DailyBusSelectionProps> = ({ onBusConfirmed }) => {
  const { 
    buses, 
    selectedBus, 
    currentDriverAccount, 
    selectedSchool,
    selectDailyBus, 
    startTripWithLocation,
    currentDailyAssignment,
    isTripActive,
    setActiveTab
  } = useTransport();

  const [selectedBusIdState, setSelectedBusIdState] = useState<string>(
    currentDailyAssignment?.busId || selectedBus?.id || buses[0]?.id || 'bus-ap-05'
  );
  const [selectedShift, setSelectedShift] = useState<string>('Morning Route (07:00 AM - 08:30 AM)');
  const [showConfirmStep, setShowConfirmStep] = useState<boolean>(false);
  const [showLocationPrompt, setShowLocationPrompt] = useState<boolean>(false);
  const [locationDeniedError, setLocationDeniedError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filter buses belonging to the driver's school
  const orgBuses = buses.filter(b => b.schoolId === selectedSchool.id || !b.schoolId);

  const chosenBus = buses.find(b => b.id === selectedBusIdState) || buses[0];

  const handleSelectBusCard = (bus: BusType) => {
    setErrorMessage(null);
    setSelectedBusIdState(bus.id);
  };

  const handleProceedToConfirmation = () => {
    if (!chosenBus) return;
    
    // Validate if bus is in use by someone else on an active trip
    if (chosenBus.status === 'on_route' && chosenBus.driverId && chosenBus.driverId !== currentDriverAccount?.id) {
      setErrorMessage(`Bus ${chosenBus.busNumber} is currently on an active trip operated by Driver ${chosenBus.driverName}. Please select an available vehicle.`);
      return;
    }

    const res = selectDailyBus(chosenBus.id, selectedShift);
    if (!res.success) {
      setErrorMessage(res.error || 'Failed to select bus.');
      return;
    }

    setShowConfirmStep(true);
  };

  const handleInitiateTrip = () => {
    // Show location permission prompt
    setShowLocationPrompt(true);
  };

  const handleGrantLocationPermission = () => {
    setShowLocationPrompt(false);
    setLocationDeniedError(null);
    const startRes = startTripWithLocation(chosenBus.id);
    if (startRes.success) {
      if (onBusConfirmed) onBusConfirmed();
      setActiveTab('dashboard');
    }
  };

  const handleDenyLocationPermission = () => {
    setShowLocationPrompt(false);
    setLocationDeniedError(
      'Location sharing is required for Driver Live Mode so parents and school dispatch can track vehicle telemetry in real-time. Please grant permission to begin the route.'
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-700 shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400 font-extrabold text-2xl flex items-center justify-center shadow-inner">
              <Bus className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Daily Vehicle Pairing
                </span>
                <span className="text-[11px] font-bold text-slate-400">
                  Org: {selectedSchool.name}
                </span>
              </div>
              <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
                Which bus are you operating today?
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                Driver: <strong className="text-white">{currentDriverAccount?.name || 'Capt. Ramesh'}</strong> ({currentDriverAccount?.driverId || 'DRV-001'}) • Select your assigned bus for today's roster.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('profile')}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all"
            >
              My Profile & Device
            </button>
            <button
              onClick={() => setActiveTab('trip-history')}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all"
            >
              Trip History
            </button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {locationDeniedError && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Location Access Denied</span>
          </div>
          <p className="text-slate-700">{locationDeniedError}</p>
          <button
            onClick={handleInitiateTrip}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
          >
            Retry Granting Location Access
          </button>
        </div>
      )}

      {!showConfirmStep ? (
        <div className="space-y-6">
          
          {/* Shift Selection Pill Bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Select Today's Operating Shift:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                'Morning Route (07:00 AM - 08:30 AM)',
                'Afternoon Drop (02:30 PM - 04:00 PM)',
                'Evening Extracurricular (05:00 PM - 06:30 PM)'
              ].map(shift => (
                <button
                  key={shift}
                  onClick={() => setSelectedShift(shift)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedShift === shift
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {shift.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Bus Grid (Belonging to this school, e.g. AP-01 through AP-10) */}
          <div>
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="font-heading font-extrabold text-lg text-slate-900 flex items-center gap-2">
                <Bus className="w-5 h-5 text-amber-600" />
                <span>Available Fleet Vehicles ({orgBuses.length} registered)</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                School: <strong className="text-slate-800">{selectedSchool.name}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orgBuses.map((bus) => {
                const isSelected = selectedBusIdState === bus.id;
                const isBusy = bus.status === 'on_route' && bus.driverId !== currentDriverAccount?.id;

                return (
                  <div
                    key={bus.id}
                    onClick={() => !isBusy && handleSelectBusCard(bus)}
                    className={`rounded-3xl p-5 border transition-all cursor-pointer flex flex-col justify-between space-y-4 relative ${
                      isBusy
                        ? 'bg-slate-100/70 border-slate-200 opacity-70 cursor-not-allowed'
                        : isSelected
                        ? 'bg-amber-50/70 border-amber-500 ring-2 ring-amber-500/30 shadow-md'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${
                          isSelected 
                            ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30' 
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          🚌
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-heading font-extrabold text-lg text-slate-900">
                              Bus {bus.busNumber}
                            </h3>
                            {isSelected && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-extrabold">
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 font-medium">{bus.model}</p>
                        </div>
                      </div>

                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        isBusy 
                          ? 'bg-rose-100 text-rose-800' 
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {isBusy ? 'In Use' : 'Available'}
                      </span>
                    </div>

                    {/* Specifications */}
                    <div className="space-y-2 text-xs pt-1 border-t border-slate-100">
                      <div className="flex justify-between items-center text-slate-600">
                        <span className="font-semibold">License Plate:</span>
                        <span className="font-mono font-bold text-slate-900">{bus.plateNumber}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600">
                        <span className="font-semibold">Assigned Route:</span>
                        <span className="font-bold text-blue-600 truncate max-w-[170px]">{bus.routeName}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600">
                        <span className="font-semibold">Seating Capacity:</span>
                        <span className="font-bold text-slate-800">{bus.capacity} Seats</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600">
                        <span className="font-semibold">Fuel Level:</span>
                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                          <Fuel className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{bus.fuelPercent}%</span>
                        </div>
                      </div>
                    </div>

                    {isBusy && (
                      <p className="text-[10px] text-rose-600 font-bold bg-rose-50 p-2 rounded-xl border border-rose-200">
                        ⚠️ Active trip in progress by {bus.driverName}
                      </p>
                    )}

                    {/* Bottom select button */}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isBusy) {
                          handleSelectBusCard(bus);
                          handleProceedToConfirmation();
                        }
                      }}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                        isBusy
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : isSelected
                          ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Confirm Vehicle ({bus.busNumber})</span>
                        </>
                      ) : (
                        <span>Select Bus {bus.busNumber}</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Ready to operate <strong className="text-blue-600">Bus {chosenBus.busNumber}</strong> on {chosenBus.routeName}
                </p>
                <p className="text-[11px] text-slate-500">
                  Shift: {selectedShift} • Telematics pairing will link live coordinates
                </p>
              </div>
            </div>

            <button
              onClick={handleProceedToConfirmation}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-sm shadow-lg shadow-amber-600/30 flex items-center justify-center gap-2 transition-all"
            >
              <span>Continue with Bus {chosenBus.busNumber}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      ) : (
        /* Confirmation & Location Sharing Permission Step */
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6 max-w-2xl mx-auto">
          
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto text-3xl shadow-inner">
              🚌
            </div>
            <h2 className="font-heading font-extrabold text-2xl text-slate-900">
              You're operating Bus {chosenBus.busNumber} today
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Please verify your vehicle pairing and route details before starting the trip engine.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-200">
              <span className="text-slate-500 font-semibold">Operating Driver:</span>
              <span className="font-bold text-slate-900">{currentDriverAccount?.name} ({currentDriverAccount?.driverId})</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200">
              <span className="text-slate-500 font-semibold">Organization:</span>
              <span className="font-bold text-blue-600">{selectedSchool.name}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200">
              <span className="text-slate-500 font-semibold">Vehicle & Model:</span>
              <span className="font-bold text-slate-900">Bus {chosenBus.busNumber} • {chosenBus.model}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200">
              <span className="text-slate-500 font-semibold">License Plate:</span>
              <span className="font-mono font-bold text-slate-800">{chosenBus.plateNumber}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200">
              <span className="text-slate-500 font-semibold">Assigned Route:</span>
              <span className="font-bold text-emerald-700">{chosenBus.routeName}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500 font-semibold">Operating Shift:</span>
              <span className="font-bold text-slate-800">{selectedShift}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 text-blue-900 text-xs flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Real-Time Telematics & Geofence Active</p>
              <p className="text-[11px] text-blue-700 mt-0.5">
                Starting this trip initiates continuous GPS position broadcasting for parent tracking, automated ETA calculations, and NFC attendance logging.
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              onClick={() => setShowConfirmStep(false)}
              className="w-full sm:w-1/3 py-3.5 rounded-2xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
            >
              ← Change Bus
            </button>

            <button
              onClick={handleInitiateTrip}
              className="w-full sm:w-2/3 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
            >
              <Navigation className="w-5 h-5" />
              <span>START TRIP & SHARE LOCATION</span>
            </button>
          </div>

        </div>
      )}

      {/* Location Permission Modal Dialog */}
      {showLocationPrompt && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
              <MapPin className="w-7 h-7 animate-bounce" />
            </div>

            <div className="text-center space-y-1.5">
              <h3 className="font-heading font-extrabold text-xl text-slate-900">
                Allow Location Access?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                BusBuddy needs your device location to share the live bus coordinates with <strong>{selectedSchool.name}</strong> and authorized student parents.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] space-y-1 text-slate-600">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Encrypted & Restricted Transmission</span>
              </div>
              <p>
                Telemetry is transmitted exclusively during active trips and automatically ceases when you end the trip.
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <button
                onClick={handleGrantLocationPermission}
                className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md shadow-blue-600/30 flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Allow Location (Start Trip)</span>
              </button>

              <button
                onClick={handleDenyLocationPermission}
                className="w-full py-2.5 rounded-xl text-slate-500 hover:text-slate-700 font-semibold text-xs text-center"
              >
                Not Now / Deny
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { useTransport } from '../../context/TransportContext';
import { InteractiveMap } from '../common/InteractiveMap';
import { Bus } from '../../types';
import { PARENT_HOME_LOCATION } from '../../data/mockData';
import { 
  Bus as BusIcon, 
  MapPin, 
  Phone, 
  User, 
  Gauge, 
  Clock, 
  Navigation, 
  Radio, 
  ShieldCheck, 
  Search, 
  Filter, 
  X, 
  ExternalLink,
  ChevronRight,
  Info,
  CheckCircle2,
  Compass
} from 'lucide-react';

// Haversine distance calculator in kilometers
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10;
}

// Consistent driver and conductor phone numbers and details per bus
export function getBusStaff(bus: Bus) {
  const driverName = bus.driverName && bus.driverName !== 'Unassigned' 
    ? bus.driverName 
    : 'Ramesh Kumar';
  const driverPhone = bus.driverPhone || '+91 90000 00001';

  let conductorName = bus.conductorName;
  let conductorPhone = bus.conductorPhone;

  if (!conductorName || !conductorPhone) {
    const num = bus.busNumber.toUpperCase();
    if (num.includes('01') || num.includes('KA-01')) {
      conductorName = 'Manoj Singh';
      conductorPhone = '+91 98450 44556';
    } else if (num.includes('02')) {
      conductorName = 'Anand Kumar';
      conductorPhone = '+91 98450 55667';
    } else if (num.includes('03')) {
      conductorName = 'Pradeep Rao';
      conductorPhone = '+91 98450 66778';
    } else if (num.includes('04')) {
      conductorName = 'Vinod Nair';
      conductorPhone = '+91 98450 77889';
    } else if (num.includes('05')) {
      conductorName = 'Kishore Reddy';
      conductorPhone = '+91 98450 88990';
    } else {
      conductorName = 'Sandeep Patil';
      conductorPhone = '+91 98450 99001';
    }
  }

  return { driverName, driverPhone, conductorName, conductorPhone };
}

export const ParentNearbyBus: React.FC = () => {
  const { buses, selectedBus, setActiveTab } = useTransport();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(10);
  const [selectedNearbyBus, setSelectedNearbyBus] = useState<Bus | null>(selectedBus || buses[0] || null);
  const [showDetailsModal, setShowDetailsModal] = useState<boolean>(false);

  const userLocation = PARENT_HOME_LOCATION;

  // Calculate distances and enrich buses
  const enrichedBuses = useMemo(() => {
    return buses.map(bus => {
      const distance = getDistanceKm(
        userLocation.lat,
        userLocation.lng,
        bus.currentLat,
        bus.currentLng
      );
      const staff = getBusStaff(bus);
      return {
        ...bus,
        calculatedDistanceKm: distance,
        staff
      };
    }).sort((a, b) => a.calculatedDistanceKm - b.calculatedDistanceKm);
  }, [buses, userLocation]);

  // Filtered nearby buses based on radius and search query
  const filteredBuses = useMemo(() => {
    return enrichedBuses.filter(bus => {
      const matchesRadius = bus.calculatedDistanceKm <= maxRadiusKm;
      const matchesQuery = 
        bus.busNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bus.routeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bus.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bus.staff.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bus.staff.conductorName.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesRadius && matchesQuery;
    });
  }, [enrichedBuses, maxRadiusKm, searchQuery]);

  const handleSelectBus = (bus: Bus) => {
    setSelectedNearbyBus(bus);
    setShowDetailsModal(true);
  };

  const handleCall = (phoneNumber: string) => {
    window.open(`tel:${phoneNumber}`, '_self');
  };

  const currentModalStaff = selectedNearbyBus ? getBusStaff(selectedNearbyBus) : null;
  const currentModalDistance = selectedNearbyBus ? getDistanceKm(
    userLocation.lat,
    userLocation.lng,
    selectedNearbyBus.currentLat,
    selectedNearbyBus.currentLng
  ) : 0;

  return (
    <div id="parent-nearby-buses-view" className="space-y-5 max-w-6xl mx-auto pb-12">
      
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md shadow-blue-600/20 shrink-0">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-heading text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Nearby Buses Radar
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
                <span>{filteredBuses.length} Buses in Range</span>
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 truncate mt-0.5">
              Sample transit radar centered around <strong className="text-slate-700">{userLocation.name}</strong>
            </p>
          </div>
        </div>

        {/* Quick action to switch back to assigned bus */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <BusIcon className="w-4 h-4 text-blue-600" />
            <span>My Assigned Bus</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Radar Map (Left) + Buses List & Staff Directory (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Column: Interactive Radar Map */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col">
          <div className="bg-slate-900 text-white px-4 sm:px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-extrabold tracking-wide">
              <Compass className="w-4 h-4 text-blue-400" />
              <span>INTERACTIVE FLEET RADAR</span>
            </div>
            <span className="text-[11px] font-bold text-slate-300">
              Click any bus icon on map to view contacts
            </span>
          </div>

          <div className="h-[420px] sm:h-[480px] w-full relative">
            <InteractiveMap
              bus={selectedNearbyBus || buses[0]}
              allBuses={buses}
              showGeofence={true}
              height="100%"
              onBusSelect={(bus) => handleSelectBus(bus)}
            />
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 font-medium flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Green circle: Safe Parent Neighborhood Geofence (600m)</span>
            </div>
            <span className="text-[11px] font-bold text-blue-600">
              {buses.length} Sample buses
            </span>
          </div>
        </div>

        {/* Right Column: Filterable List of Nearby Buses */}
        <div className="lg:col-span-5 space-y-3.5 flex flex-col">
          
          {/* Filter & Search Bar */}
          <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search bus, route, driver or conductor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Radius Distance Filter Slider */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-1 pt-1">
              <span className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-blue-600" />
                <span>Search Radius:</span>
              </span>
              <span className="text-blue-700 font-black">{maxRadiusKm} km</span>
            </div>
            <input
              type="range"
              min="1"
              max="15"
              step="1"
              value={maxRadiusKm}
              onChange={(e) => setMaxRadiusKm(Number(e.target.value))}
              className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* Bus Cards List */}
          <div className="space-y-2.5 overflow-y-auto max-h-[460px] pr-1">
            {filteredBuses.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-2">
                <BusIcon className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-heading font-black text-sm text-slate-700">No buses found within {maxRadiusKm} km</p>
                <p className="text-xs text-slate-400">Try expanding your search radius or clearing search keywords.</p>
                <button
                  type="button"
                  onClick={() => {
                    setMaxRadiusKm(15);
                    setSearchQuery('');
                  }}
                  className="mt-2 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100"
                >
                  Reset Radius to 15 km
                </button>
              </div>
            ) : (
              filteredBuses.map((bus) => {
                const isSelected = selectedNearbyBus?.id === bus.id;
                return (
                  <div
                    key={bus.id}
                    id={`bus-card-${bus.id}`}
                    onClick={() => handleSelectBus(bus)}
                    className={`bg-white border rounded-2xl p-3.5 shadow-2xs transition-all cursor-pointer hover:shadow-md hover:border-blue-300 hover:scale-[1.01] ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-600/20 bg-blue-50/20'
                        : 'border-slate-200/90'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      
                      {/* Bus Number & Distance */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                          isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-800'
                        }`}>
                          <BusIcon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-heading font-black text-sm text-slate-900 truncate">
                              {bus.busNumber.toUpperCase().startsWith('BUS') ? bus.busNumber : `Bus ${bus.busNumber}`}
                            </h3>
                            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                              {bus.plateNumber}
                            </span>
                          </div>
                          <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                            {bus.routeName}
                          </p>
                        </div>
                      </div>

                      {/* Distance Badge */}
                      <div className="text-right shrink-0">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                          <Navigation className="w-3 h-3 text-blue-600" />
                          <span>{bus.calculatedDistanceKm} km</span>
                        </span>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">
                          {bus.speedKmH > 0 ? `${bus.speedKmH} km/h` : 'Stopped'}
                        </p>
                      </div>
                    </div>

                    {/* Quick Staff Preview Strip */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <User className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="text-[11px] text-slate-500 truncate">
                          Driver: <strong className="text-slate-800 font-bold">{bus.staff.driverName.split(' ')[0]}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <User className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="text-[11px] text-slate-500 truncate">
                          Cond: <strong className="text-slate-800 font-bold">{bus.staff.conductorName.split(' ')[0]}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Tap to view contacts button */}
                    <div className="mt-2 text-right">
                      <span className="text-[11px] font-extrabold text-blue-600 inline-flex items-center gap-1 hover:underline">
                        <span>Tap to view Driver & Conductor Contacts</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>
      </div>

      {/* Pop-up Details Modal when a bus is pressed */}
      {showDetailsModal && selectedNearbyBus && currentModalStaff && (
        <div 
          id="bus-staff-contact-modal" 
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowDetailsModal(false)}
        >
          <div 
            className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 max-w-lg w-full shadow-2xl space-y-5 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md shadow-blue-600/20 shrink-0">
                  <BusIcon className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading font-black text-xl text-slate-900">
                      {selectedNearbyBus.busNumber.toUpperCase().startsWith('BUS') ? selectedNearbyBus.busNumber : `Bus ${selectedNearbyBus.busNumber}`}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                      {currentModalDistance} km away
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    {selectedNearbyBus.schoolName} • {selectedNearbyBus.plateNumber}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowDetailsModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Route & Telematics Status Strip */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-600">Assigned Route:</span>
                <span className="font-extrabold text-slate-900 text-right">{selectedNearbyBus.routeName}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 text-center">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Current Speed</p>
                  <p className="text-xs font-black text-slate-800 font-heading">
                    {selectedNearbyBus.speedKmH > 0 ? `${selectedNearbyBus.speedKmH} km/h` : 'Stopped'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Next Stop</p>
                  <p className="text-xs font-black text-slate-800 font-heading truncate">
                    {selectedNearbyBus.nextStopName || 'Agara Lake'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Est. Arrival</p>
                  <p className="text-xs font-black text-blue-600 font-heading">
                    ~{selectedNearbyBus.etaMinutes || 8} mins
                  </p>
                </div>
              </div>
            </div>

            {/* Staff Details Section: Driver & Conductor Contacts */}
            <div className="space-y-3">
              <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                Authorized Bus Staff Contacts
              </p>

              {/* Driver Contact Card */}
              <div className="bg-amber-50/60 border border-amber-200/90 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 border border-amber-300 flex items-center justify-center font-bold shrink-0">
                    <User className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-200/70 px-2 py-0.5 rounded-full">
                        Driver
                      </span>
                    </div>
                    <p className="font-heading font-black text-slate-900 text-sm truncate mt-1">
                      {currentModalStaff.driverName}
                    </p>
                    <p className="text-xs font-extrabold text-amber-800 truncate">
                      {currentModalStaff.driverPhone}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  id="btn-modal-call-driver"
                  onClick={() => handleCall(currentModalStaff.driverPhone)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call</span>
                </button>
              </div>

              {/* Conductor Contact Card */}
              <div className="bg-blue-50/60 border border-blue-200/90 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-800 border border-blue-300 flex items-center justify-center font-bold shrink-0">
                    <User className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-200/70 px-2 py-0.5 rounded-full">
                        Conductor
                      </span>
                    </div>
                    <p className="font-heading font-black text-slate-900 text-sm truncate mt-1">
                      {currentModalStaff.conductorName}
                    </p>
                    <p className="text-xs font-extrabold text-blue-800 truncate">
                      {currentModalStaff.conductorPhone}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  id="btn-modal-call-conductor"
                  onClick={() => handleCall(currentModalStaff.conductorPhone)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call</span>
                </button>
              </div>

            </div>

            {/* Modal Bottom Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDetailsModal(false)}
                className="py-3 px-4 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDetailsModal(false);
                }}
                className="py-3 px-4 rounded-2xl text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-1.5"
              >
                <Compass className="w-4 h-4" />
                <span>Track on Map</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

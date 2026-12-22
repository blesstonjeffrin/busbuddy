import React, { useEffect, useRef, useState } from 'react';
import { createMapTiles } from '@/src/mapTiles';
import L from 'leaflet';
import type { Bus, SchoolDistrict } from '../../../types';
import { useTransport } from '../../../context/TransportContext';
import { 
  Globe, 
  MapPin, 
  Bus as BusIcon, 
  Filter, 
  Layers, 
  Radio, 
  ShieldAlert, 
  Search, 
  Sliders, 
  Maximize2, 
  RefreshCw,
  Zap,
  Activity
} from 'lucide-react';

interface IndiaFleetMapTabProps {
  onSelectBus: (bus: Bus) => void;
  onSelectSchool: (schoolId: string) => void;
}

export const IndiaFleetMapTab: React.FC<IndiaFleetMapTabProps> = ({ onSelectBus, onSelectSchool }) => {
  const { buses, schools } = useTransport();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const [selectedMetro, setSelectedMetro] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showTrafficHeatmap, setShowTrafficHeatmap] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sample India Metro Hub Markers
  const metroClusters = [
    { id: 'm1', city: 'Bengaluru Metros', lat: 12.9716, lng: 77.5946, busesCount: 8900, schoolsCount: 1240, status: 'normal' },
    { id: 'm2', city: 'Delhi NCR Region', lat: 28.6139, lng: 77.2090, busesCount: 14200, schoolsCount: 2150, status: 'heavy_traffic' },
    { id: 'm3', city: 'Mumbai Metropolitan', lat: 19.0760, lng: 72.8777, busesCount: 11500, schoolsCount: 1890, status: 'normal' },
    { id: 'm4', city: 'Hyderabad Hub', lat: 17.3850, lng: 78.4867, busesCount: 6800, schoolsCount: 1020, status: 'normal' },
    { id: 'm5', city: 'Chennai District', lat: 13.0827, lng: 80.2707, busesCount: 6100, schoolsCount: 940, status: 'normal' },
    { id: 'm6', city: 'Kolkata Cluster', lat: 22.5726, lng: 88.3639, busesCount: 4900, schoolsCount: 780, status: 'normal' },
    { id: 'm7', city: 'Pune Hub', lat: 18.5204, lng: 73.8567, busesCount: 3800, schoolsCount: 650, status: 'normal' },
  ];

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center map on India
    const map = L.map(mapContainerRef.current, {
      center: [20.5937, 78.9629], // Center India
      zoom: 5,
      zoomControl: false,
      attributionControl: true
    });

    mapInstanceRef.current = map;

    // Shared OpenFreeMap basemap
    createMapTiles().addTo(map);

    // Render Metro Clusters
    metroClusters.forEach(m => {
      const clusterIcon = L.divIcon({
        className: 'custom-metro-cluster',
        html: `
          <div class="relative flex items-center justify-center w-12 h-12 bg-purple-900 text-white rounded-full shadow-2xl border-2 border-purple-400 transform hover:scale-115 transition-transform cursor-pointer">
            <div class="text-center leading-none">
              <span class="block text-[10px] font-black text-amber-300 uppercase">${m.busesCount}</span>
              <span class="block text-[8px] font-bold text-purple-200">BUSES</span>
            </div>
            <span class="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-white text-[10px] font-extrabold px-2 py-0.5 rounded shadow-lg border border-slate-700">
              ${m.city}
            </span>
          </div>
        `,
        iconSize: [48, 48],
        iconAnchor: [24, 24]
      });

      const marker = L.marker([m.lat, m.lng], { icon: clusterIcon }).addTo(map);
      marker.bindPopup(`
        <div class="p-2 font-sans text-xs space-y-1">
          <p class="font-bold text-slate-900 text-sm">${m.city}</p>
          <p class="text-slate-600">${m.busesCount} Active Buses • ${m.schoolsCount} Schools</p>
          <p class="text-emerald-600 font-bold">120ms GPS Latency OK</p>
        </div>
      `);
    });

    // Render Sample Active Buses Pins (Bengaluru area)
    buses.forEach(b => {
      const busIcon = L.divIcon({
        className: 'custom-bus-pin',
        html: `
          <div class="relative flex items-center justify-center w-9 h-9 bg-blue-600 text-white rounded-2xl shadow-xl border-2 border-white transform hover:scale-125 transition-transform cursor-pointer animate-pulse">
            <svg class="w-5 h-5 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h8m-8 4h8m-4 8v-2m-6 2v-2m14 2v-2m-16-4h18a2 2 0 002-2V7a2 2 0 00-2-2H3a2 2 0 00-2 2v6a2 2 0 002 2z" />
            </svg>
            <span class="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-blue-900 text-white text-[9px] font-bold px-1.5 py-0.2 rounded shadow">${b.busNumber.split(' ')[0]}</span>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const busMarker = L.marker([b.currentLat, b.currentLng], { icon: busIcon }).addTo(map);
      busMarker.on('click', () => {
        onSelectBus(b);
      });
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [buses]);

  const handleZoomToMetro = (lat: number, lng: number) => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([lat, lng], 13, { duration: 1.5 });
    }
  };

  const handleResetZoom = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([20.5937, 78.9629], 5, { duration: 1.5 });
    }
  };

  return (
    <div className="space-y-4 pb-8">
      
      {/* Top Controls Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <h2 className="font-heading font-extrabold text-lg text-slate-900">Live India Telematics & Fleet Command Map</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              NATIONAL GPS GRID
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Tracking 61,200 buses and 10,480 schools live across 28 states</p>
        </div>

        {/* Filters & Metro Fast Select */}
        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto justify-end">
          <div className="relative flex-1 md:w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Search school / bus..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 font-medium text-xs"
            />
          </div>

          <button
            onClick={handleResetZoom}
            className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all flex items-center gap-1"
          >
            <Globe className="w-3.5 h-3.5 text-amber-300" />
            <span>National View</span>
          </button>
        </div>
      </div>

      {/* Main Map Container */}
      <div className="relative w-full h-[620px] rounded-2xl overflow-hidden border border-slate-200 shadow-lg">
        
        {/* Leaflet Canvas */}
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {/* Floating Metro Hub Quick Jump (Top-Left) */}
        <div className="absolute top-4 left-4 z-20 max-w-xs w-full bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-4 border border-slate-800 shadow-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-heading font-extrabold text-xs text-amber-300 tracking-tight">Metro Hub Quick Jump</span>
            <span className="text-[10px] font-mono text-emerald-400 font-bold">120ms LATENCY</span>
          </div>

          <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
            {metroClusters.map((m) => (
              <button
                key={m.id}
                onClick={() => handleZoomToMetro(m.lat, m.lng)}
                className="w-full text-left p-2 rounded-xl bg-slate-800/80 hover:bg-purple-900/60 border border-slate-700/60 flex items-center justify-between text-xs transition-all group"
              >
                <div>
                  <p className="font-bold text-white group-hover:text-amber-300">{m.city}</p>
                  <p className="text-[10px] text-slate-400">{m.schoolsCount} Schools • {m.busesCount} Buses</p>
                </div>
                <MapPin className="w-4 h-4 text-purple-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Floating Active Telematics Stats (Bottom-Left) */}
        <div className="absolute bottom-4 left-4 z-20 max-w-xs w-full bg-white/95 backdrop-blur-md rounded-2xl p-3.5 border border-slate-200 shadow-xl space-y-2">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Selected Bus Quick Action</span>
          <p className="text-xs text-slate-600">
            Click any bus pin on map or list to inspect real-time telematics, driver photo, route details, or call driver.
          </p>
        </div>

        {/* Floating Sample Buses Roster (Bottom-Right) */}
        <div className="absolute bottom-4 right-4 z-20 hidden md:block max-w-xs w-full bg-white/95 backdrop-blur-md rounded-2xl p-3.5 border border-slate-200 shadow-xl space-y-2 max-h-[240px] overflow-y-auto">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
            <h4 className="font-heading font-bold text-xs text-slate-900">Live Active Fleet Vehicles</h4>
            <span className="text-[10px] font-bold text-blue-600">{buses.length} Active</span>
          </div>

          <div className="space-y-1.5 text-xs">
            {buses.map((b) => (
              <div 
                key={b.id}
                onClick={() => onSelectBus(b)}
                className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 cursor-pointer flex items-center justify-between transition-all"
              >
                <div>
                  <p className="font-bold text-slate-900">{b.busNumber}</p>
                  <p className="text-[10px] text-slate-500">{b.driverName}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-blue-600">{b.speedKmH} km/h</span>
                  <span className="block text-[9px] text-emerald-600 font-bold">{b.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

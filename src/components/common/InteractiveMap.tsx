import React, { useEffect, useRef, useState } from 'react';
import { createMapTiles } from '@/src/mapTiles';
import L from 'leaflet';
import { Bus, Stop } from '../../types';
import { ROUTE_WAYPOINTS, PARENT_HOME_LOCATION, SCHOOL_LOCATION } from '../../data/mockData';
import { Navigation, Compass, ShieldCheck, CheckCircle2, CircleDot } from 'lucide-react';

interface InteractiveMapProps {
  bus: Bus;
  stops?: Stop[];
  routeWaypoints?: [number, number][];
  allBuses?: Bus[];
  showGeofence?: boolean;
  showTraffic?: boolean;
  height?: string;
  onBusSelect?: (bus: Bus) => void;
  interactiveControls?: boolean;
  isTripCompleted?: boolean;
}

// Project the bus onto its closest route segment to calculate progress.
function calculateRouteProgress(
  waypoints: [number, number][],
  busLat: number,
  busLng: number,
  isTripCompleted: boolean = false
): number {
  if (!waypoints || waypoints.length < 2) {
    return 0;
  }

  if (isTripCompleted) {
    return 100;
  }

  let minDistanceSq = Infinity;
  let closestSegmentIndex = 0;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const p1 = waypoints[i];
    const p2 = waypoints[i + 1];

    const dx = p2[1] - p1[1];
    const dy = p2[0] - p1[0];
    const segLengthSq = dx * dx + dy * dy;

    let t = 0;
    if (segLengthSq > 0) {
      t = Math.max(0, Math.min(1, ((busLng - p1[1]) * dx + (busLat - p1[0]) * dy) / segLengthSq));
    }

    const projLat = p1[0] + t * dy;
    const projLng = p1[1] + t * dx;

    const distSq = (busLat - projLat) ** 2 + (busLng - projLng) ** 2;
    if (distSq < minDistanceSq) {
      minDistanceSq = distSq;
      closestSegmentIndex = i;
    }
  }

  return Math.min(
    100,
    Math.max(0, Math.round(((closestSegmentIndex + 0.5) / (waypoints.length - 1)) * 100))
  );
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  bus,
  routeWaypoints = ROUTE_WAYPOINTS,
  allBuses,
  showGeofence = true,
  height = '100%',
  onBusSelect,
  interactiveControls = true,
  isTripCompleted = false
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseRef = useRef<L.Layer | null>(null);
  
  // Markers refs
  const busMarkerRef = useRef<L.Marker | null>(null);
  const otherBusMarkersRef = useRef<L.Marker[]>([]);
  const geofenceCircleRef = useRef<L.Circle | null>(null);
  const originMarkerRef = useRef<L.Marker | null>(null);
  const schoolMarkerRef = useRef<L.Marker | null>(null);

  const [mapType, setMapType] = useState<'street' | 'satellite' | 'dark'>('street');
  const [followBus, setFollowBus] = useState<boolean>(true);
  const [liveProgress, setLiveProgress] = useState<number>(50);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialLat = bus.currentLat;
    const initialLng = bus.currentLng;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 14,
      zoomControl: false,
      attributionControl: true
    });

    mapInstanceRef.current = map;

    // Tile layers
    baseRef.current=createMapTiles().addTo(map);

    // Origin / Start of Route Marker
    if (routeWaypoints.length > 0) {
      const originPt = routeWaypoints[0];
      const originIcon = L.divIcon({
        className: 'custom-origin-pin',
        html: `
          <div class="relative flex items-center justify-center w-7 h-7 bg-slate-700 text-white rounded-full shadow-md border-2 border-white ring-2 ring-slate-400">
            <span class="text-[10px] font-bold">A</span>
            <span class="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-800 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">Origin</span>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      originMarkerRef.current = L.marker([originPt[0], originPt[1]], { icon: originIcon }).addTo(map);
      originMarkerRef.current.bindPopup(`
        <div class="p-2 text-xs">
          <p class="font-bold text-slate-900">Route Origin Point</p>
          <p class="text-slate-500 text-[11px]">Bus dispatch start</p>
        </div>
      `);
    }

    // Destination / School Marker
    const destPt = routeWaypoints.length > 0 ? routeWaypoints[routeWaypoints.length - 1] : [SCHOOL_LOCATION.lat, SCHOOL_LOCATION.lng];
    const schoolIcon = L.divIcon({
      className: 'custom-school-pin',
      html: `
        <div class="relative flex items-center justify-center w-9 h-9 bg-blue-700 text-white rounded-full shadow-lg border-2 border-white ring-4 ring-blue-500/30 transform hover:scale-110 transition-transform">
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span class="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-blue-900 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">School Destination</span>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    schoolMarkerRef.current = L.marker([destPt[0], destPt[1]], { icon: schoolIcon }).addTo(map);
    schoolMarkerRef.current.bindPopup(`
      <div class="p-2 text-xs text-slate-900">
        <p class="font-bold text-blue-700">ABC International School</p>
        <p class="text-slate-500 text-[11px]">Campus Main Gate (Destination)</p>
      </div>
    `);

    // Primary Animated Bus Marker
    const busIconHtml = `
      <div class="relative group cursor-pointer">
        <div class="absolute -inset-2 bg-blue-500/30 rounded-full animate-ping"></div>
        <div class="relative flex items-center justify-center w-11 h-11 bg-amber-400 text-slate-900 rounded-full shadow-2xl border-2 border-white ring-4 ring-amber-400/40 transform hover:scale-110 transition-transform">
          <span class="text-lg">🚌</span>
          <span class="absolute -top-2 -right-2 bg-blue-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shadow border border-white">
            ${bus.speedKmH}km/h
          </span>
        </div>
      </div>
    `;

    const busIcon = L.divIcon({
      className: 'custom-bus-marker',
      html: busIconHtml,
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    });

    busMarkerRef.current = L.marker([bus.currentLat, bus.currentLng], { icon: busIcon }).addTo(map);
    busMarkerRef.current.bindPopup(`
      <div class="p-3 min-w-[180px]">
        <div class="flex items-center gap-2 mb-1">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
          <p class="font-bold text-sm text-slate-900">${bus.busNumber}</p>
        </div>
        <p class="text-xs text-slate-500">${bus.routeName}</p>
        <div class="mt-2 pt-2 border-t border-slate-100 grid grid-cols-2 gap-1 text-[11px]">
          <div><span class="text-slate-400">Driver:</span> <p class="font-semibold text-slate-800">${bus.driverName.split(' ')[1] || bus.driverName}</p></div>
          <div><span class="text-slate-400">ETA:</span> <p class="font-semibold text-blue-600">${bus.etaMinutes} mins</p></div>
        </div>
      </div>
    `);

    // Additional Fleet Buses if present
    if (allBuses && allBuses.length > 0) {
      allBuses.forEach((b) => {
        if (b.id === bus.id) return;

        const isDelayed = b.status === 'delayed';
        const otherIconHtml = `
          <div class="relative group cursor-pointer">
            <div class="relative flex items-center justify-center w-9 h-9 ${isDelayed ? 'bg-amber-100' : 'bg-blue-100'} text-slate-900 rounded-full shadow-lg border-2 border-white ring-2 ring-blue-400/30 transform hover:scale-110 transition-transform">
              <span class="text-sm">🚌</span>
              <span class="absolute -top-1 -right-1 bg-slate-800 text-white text-[8px] font-extrabold px-1 rounded-full shadow">
                ${b.speedKmH}km/h
              </span>
            </div>
          </div>
        `;

        const otherIcon = L.divIcon({
          className: 'custom-fleet-bus-marker',
          html: otherIconHtml,
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });

        const m = L.marker([b.currentLat, b.currentLng], { icon: otherIcon }).addTo(map);
        m.bindPopup(`
          <div class="p-2 text-xs">
            <p class="font-bold text-slate-900">${b.busNumber} (${b.routeName})</p>
            <p class="text-blue-600 mt-0.5">Driver: ${b.driverName}</p>
            <p class="text-slate-500">Speed: ${b.speedKmH} km/h • ETA: ${b.etaMinutes}m</p>
          </div>
        `);

        if (onBusSelect) {
          m.on('click', () => onBusSelect(b));
        }

        otherBusMarkersRef.current.push(m);
      });
    }

    // Safety Geofence Circle (around parent area)
    if (showGeofence) {
      geofenceCircleRef.current = L.circle([PARENT_HOME_LOCATION.lat, PARENT_HOME_LOCATION.lng], {
        radius: 600,
        color: '#10B981',
        fillColor: '#34D399',
        fillOpacity: 0.12,
        dashArray: '6, 8',
        weight: 2
      }).addTo(map);
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update progress and bus position
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const progressPct = calculateRouteProgress(
      routeWaypoints,
      bus.currentLat,
      bus.currentLng,
      isTripCompleted
    );
    setLiveProgress(progressPct);

    // Update Bus Marker
    if (busMarkerRef.current) {
      busMarkerRef.current.setLatLng([bus.currentLat, bus.currentLng]);

      const updatedBusHtml = `
        <div class="relative group">
          <div class="absolute -inset-2 bg-blue-500/30 rounded-full animate-ping"></div>
          <div class="relative flex items-center justify-center w-11 h-11 bg-amber-400 text-slate-900 rounded-full shadow-2xl border-2 border-white ring-4 ring-amber-400/40 transform hover:scale-110 transition-transform">
            <span class="text-lg">🚌</span>
            <span class="absolute -top-2 -right-2 bg-blue-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shadow border border-white">
              ${bus.speedKmH}km/h
            </span>
          </div>
        </div>
      `;

      const newIcon = L.divIcon({
        className: 'custom-bus-marker',
        html: updatedBusHtml,
        iconSize: [44, 44],
        iconAnchor: [22, 22]
      });

      busMarkerRef.current.setIcon(newIcon);
    }

    if (followBus && mapInstanceRef.current) {
      mapInstanceRef.current.panTo([bus.currentLat, bus.currentLng], { animate: true, duration: 1 });
    }
  }, [bus.currentLat, bus.currentLng, bus.speedKmH, routeWaypoints, isTripCompleted, followBus]);

  // Handle map style tile switch
  const handleMapTypeChange = (type: 'street' | 'satellite' | 'dark') => {
    if (!mapInstanceRef.current) return;
    setMapType(type);

    baseRef.current?.remove();
    baseRef.current=createMapTiles(type).addTo(mapInstanceRef.current);
  };

  const centerOnBus = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([bus.currentLat, bus.currentLng], 15, { animate: true });
      setFollowBus(true);
    }
  };

  const centerOnSchool = () => {
    if (mapInstanceRef.current && routeWaypoints.length > 0) {
      const dest = routeWaypoints[routeWaypoints.length - 1];
      mapInstanceRef.current.setView([dest[0], dest[1]], 15, { animate: true });
      setFollowBus(false);
    }
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 shadow-xs bg-slate-100" style={{ height }}>
      {/* Leaflet Map DOM Element */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Floating Map Navigation Controls */}
      {interactiveControls && (
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200 shadow-md">
          <button
            onClick={centerOnBus}
            title="Recenter on Bus"
            className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              followBus ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Follow Bus</span>
          </button>

          <button
            onClick={centerOnSchool}
            title="View School Destination"
            className="p-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Compass className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">School Gate</span>
          </button>

          <div className="h-px bg-slate-200 my-0.5" />

          {/* Map Layer Switcher */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl text-[10px] font-medium">
            <button
              onClick={() => handleMapTypeChange('street')}
              className={`px-2 py-1 rounded-lg transition-colors ${mapType === 'street' ? 'bg-white shadow-xs text-slate-900 font-bold' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Street
            </button>
            <button
              onClick={() => handleMapTypeChange('satellite')}
              className={`px-2 py-1 rounded-lg transition-colors ${mapType === 'satellite' ? 'bg-white shadow-xs text-slate-900 font-bold' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Sat
            </button>
            <button
              onClick={() => handleMapTypeChange('dark')}
              className={`px-2 py-1 rounded-lg transition-colors ${mapType === 'dark' ? 'bg-white shadow-xs text-slate-900 font-bold' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Dark
            </button>
          </div>
        </div>
      )}

      {/* Live route progress */}
      <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:bottom-4 sm:left-4 z-20 bg-slate-900/95 backdrop-blur-md text-white text-xs px-3.5 py-2.5 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-300">
            Travelled: <strong className="text-white">{liveProgress}%</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 border-l border-slate-800 pl-3">
          <span className="text-[11px] text-slate-300">
            Remaining: <strong className="text-blue-400">{100 - liveProgress}%</strong>
          </span>
        </div>

        {/* Live GPS Beacon */}
        <div className="hidden sm:flex items-center gap-1.5 border-l border-slate-800 pl-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span className="text-[11px] text-emerald-400 font-bold">Demo GPS</span>
        </div>
      </div>
    </div>
  );
};

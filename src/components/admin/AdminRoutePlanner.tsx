import React, { useState, useEffect, useRef } from 'react';
import { createMapTiles } from '@/src/mapTiles';
import L from 'leaflet';
import { useTransport } from '../../context/TransportContext';
import { Route } from '../../types';
import { 
  Route as RouteIcon, 
  MapPin, 
  Plus, 
  Undo2, 
  Trash2, 
  Save, 
  CheckCircle2, 
  Navigation, 
  Eye, 
  Edit3, 
  Sparkles,
  Info,
  Compass,
  ArrowRight
} from 'lucide-react';
import { SCHOOL_LOCATION } from '../../data/mockData';

// Calculate spherical distance along coordinate path in km
function calculatePathDistance(coords: [number, number][]): number {
  if (!coords || coords.length < 2) return 0;
  let totalKm = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    const lat1 = coords[i][0] * (Math.PI / 180);
    const lon1 = coords[i][1] * (Math.PI / 180);
    const lat2 = coords[i + 1][0] * (Math.PI / 180);
    const lon2 = coords[i + 1][1] * (Math.PI / 180);

    const dlat = lat2 - lat1;
    const dlon = lon2 - lon1;

    const a =
      Math.sin(dlat / 2) * Math.sin(dlat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dlon / 2) * Math.sin(dlon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    totalKm += 6371 * c; // Earth radius in km
  }
  return parseFloat(totalKm.toFixed(1));
}

export const AdminRoutePlanner: React.FC = () => {
  const { routes, activeRouteId, setActiveRouteId, addRoute, updateRoute, deleteRoute } = useTransport();

  const [isDrawingMode, setIsDrawingMode] = useState<boolean>(false);
  const [drawingPoints, setDrawingPoints] = useState<[number, number][]>([]);
  const [routeName, setRouteName] = useState<string>('');
  const [routeCode, setRouteCode] = useState<string>('');
  const [routeDescription, setRouteDescription] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const drawMarkersLayerRef = useRef<L.LayerGroup | null>(null);

  const selectedRoute = routes.find(r => r.id === activeRouteId) || routes[0];

  // Initialize interactive map for route viewer and drawer
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCenter = selectedRoute?.waypoints?.[0] || [SCHOOL_LOCATION.lat, SCHOOL_LOCATION.lng];

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: 14,
      zoomControl: false,
      attributionControl: true
    });

    mapInstanceRef.current = map;

    createMapTiles().addTo(map);

    drawMarkersLayerRef.current = L.layerGroup().addTo(map);

    // Click handler for drawing path
    map.on('click', (e: L.LeafletMouseEvent) => {
      // Use ref or functional update
      setDrawingPoints(prev => {
        const newPts: [number, number][] = [...prev, [e.latlng.lat, e.latlng.lng]];
        return newPts;
      });
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update map display when drawingPoints or selectedRoute changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;

    // Clear previous drawings
    if (drawMarkersLayerRef.current) {
      drawMarkersLayerRef.current.clearLayers();
    }

    if (isDrawingMode) {
      // Render the actively drawn points
      if (drawingPoints.length > 0) {
        // Add numbered waypoint point pins
        drawingPoints.forEach((pt, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === drawingPoints.length - 1 && drawingPoints.length > 1;

          const pinBg = isFirst ? 'bg-emerald-600' : isLast ? 'bg-blue-600' : 'bg-slate-800';
          const label = isFirst ? 'A' : isLast ? 'B' : `${idx + 1}`;

          const dotIcon = L.divIcon({
            className: 'draw-node-marker',
            html: `
              <div class="flex items-center justify-center w-6 h-6 ${pinBg} text-white text-[10px] font-extrabold rounded-full border-2 border-white shadow-md">
                ${label}
              </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          });

          const marker = L.marker(pt, { icon: dotIcon });
          drawMarkersLayerRef.current?.addLayer(marker);
        });

        // Pan to latest point
        const latest = drawingPoints[drawingPoints.length - 1];
        map.panTo(latest, { animate: true });
      }
    } else {
      // Show the selected route endpoints
      if (selectedRoute && selectedRoute.waypoints && selectedRoute.waypoints.length > 0) {
        // Start Pin (Origin)
        const startPt = selectedRoute.waypoints[0];
        const startIcon = L.divIcon({
          className: 'route-start-pin',
          html: `
            <div class="flex items-center justify-center w-7 h-7 bg-slate-800 text-white text-[11px] font-extrabold rounded-full border-2 border-white shadow-lg">
              A
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });
        const startMarker = L.marker(startPt, { icon: startIcon });
        drawMarkersLayerRef.current?.addLayer(startMarker);

        // End Pin (Destination)
        const endPt = selectedRoute.waypoints[selectedRoute.waypoints.length - 1];
        const endIcon = L.divIcon({
          className: 'route-end-pin',
          html: `
            <div class="flex items-center justify-center w-7 h-7 bg-blue-600 text-white text-[11px] font-extrabold rounded-full border-2 border-white shadow-lg">
              B
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });
        const endMarker = L.marker(endPt, { icon: endIcon });
        drawMarkersLayerRef.current?.addLayer(endMarker);

        // Fit map bounds to show entire route
        const bounds = L.latLngBounds(selectedRoute.waypoints);
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    }
  }, [isDrawingMode, drawingPoints, selectedRoute]);

  const handleStartNewRoute = () => {
    setIsDrawingMode(true);
    setEditingRouteId(null);
    setDrawingPoints([]);
    setRouteCode(`RT-0${routes.length + 1}`);
    setRouteName(`Route 0${routes.length + 1} — New Circuit`);
    setRouteDescription('Continuous map path connecting neighborhood areas directly to school.');
    setSaveSuccess(false);
  };

  const handleEditRoute = (route: Route) => {
    setIsDrawingMode(true);
    setEditingRouteId(route.id);
    setDrawingPoints([...route.waypoints]);
    setRouteCode(route.code);
    setRouteName(route.name);
    setRouteDescription(route.description || '');
    setSaveSuccess(false);
  };

  const handleUndoLastPoint = () => {
    setDrawingPoints(prev => prev.slice(0, -1));
  };

  const handleClearDrawing = () => {
    setDrawingPoints([]);
  };

  const handleCancelDrawing = () => {
    setIsDrawingMode(false);
    setEditingRouteId(null);
    setDrawingPoints([]);
  };

  const calculatedDist = calculatePathDistance(drawingPoints);
  const calculatedMinutes = Math.max(10, Math.round((calculatedDist / 25) * 60)); // Avg 25 km/h bus speed

  const handleSaveRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (drawingPoints.length < 2) {
      alert('Please place at least 2 points on the map to define the route path.');
      return;
    }

    if (editingRouteId) {
      updateRoute(editingRouteId, {
        code: routeCode,
        name: routeName,
        description: routeDescription,
        waypoints: drawingPoints,
        totalDistanceKm: calculatedDist,
        estimatedMinutes: calculatedMinutes
      });
    } else {
      addRoute({
        code: routeCode,
        name: routeName,
        schoolName: 'ABC International School',
        description: routeDescription,
        waypoints: drawingPoints,
        totalDistanceKm: calculatedDist,
        estimatedMinutes: calculatedMinutes,
        status: 'active'
      });
    }

    setSaveSuccess(true);
    setTimeout(() => {
      setIsDrawingMode(false);
      setEditingRouteId(null);
      setSaveSuccess(false);
    }, 1200);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <RouteIcon className="w-6 h-6 text-blue-600" />
            <h2 className="font-heading font-extrabold text-2xl text-slate-900">
              Bus Route Path Designer
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Place points on the map to calculate distance and estimated travel time.
          </p>
        </div>

        {!isDrawingMode ? (
          <button
            onClick={handleStartNewRoute}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-2 transition-colors self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Draw New Route Path</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 self-start md:self-auto">
            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 animate-pulse">
              ✏️ Drawing Mode Active
            </span>
            <button
              onClick={handleCancelDrawing}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              Exit
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Map Canvas */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-blue-600" />
              <h3 className="font-heading font-bold text-sm text-slate-900">
                {isDrawingMode ? 'Map Route Path Drawing Canvas' : selectedRoute?.name || 'Selected Route Path'}
              </h3>
            </div>

            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              {isDrawingMode 
                ? `${drawingPoints.length} Points Plotted • ${calculatedDist} km`
                : `${selectedRoute?.totalDistanceKm || 0} km • ~${selectedRoute?.estimatedMinutes || 0} mins`
              }
            </span>
          </div>

          {/* Map Container */}
          <div className="relative h-[480px] w-full rounded-xl overflow-hidden border border-slate-100 bg-slate-100">
            <div ref={mapContainerRef} className="w-full h-full z-10" />

            {/* Drawing Mode Help Banner */}
            {isDrawingMode && (
              <div className="absolute top-3 left-3 right-3 sm:right-auto z-20 bg-slate-900/95 backdrop-blur-md text-white rounded-xl p-3 border border-slate-800 shadow-xl max-w-sm space-y-2">
                <div className="flex items-center justify-between text-xs font-bold border-b border-slate-800 pb-1.5">
                  <span className="text-emerald-400">Click Map to Add Path Points</span>
                  <span className="font-mono text-slate-400">{drawingPoints.length} pts</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-tight">
                  Click along roads or transit corridors to plot the bus path.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleUndoLastPoint}
                    disabled={drawingPoints.length === 0}
                    className="flex-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Undo2 className="w-3 h-3" />
                    <span>Undo Point</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearDrawing}
                    disabled={drawingPoints.length === 0}
                    className="px-2.5 py-1.5 bg-rose-950/60 hover:bg-rose-900/80 disabled:opacity-40 text-rose-300 border border-rose-800/40 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Route Form (Drawing Mode) OR Route List (View Mode) */}
        <div className="lg:col-span-5 space-y-6">
          
          {isDrawingMode ? (
            /* Drawing / Editing Route Form */
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-heading font-bold text-base text-slate-900">
                  {editingRouteId ? 'Edit Route Path' : 'Save New Route Path'}
                </h3>
                <span className="text-xs font-mono text-slate-500">{drawingPoints.length} coordinates</span>
              </div>

              {saveSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-bold">Route Path Saved Successfully!</span>
                </div>
              )}

              <form onSubmit={handleSaveRoute} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Route Code</label>
                    <input 
                      type="text"
                      value={routeCode}
                      onChange={e => setRouteCode(e.target.value)}
                      placeholder="e.g. RT-01"
                      required
                      className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Path Distance</label>
                    <input 
                      type="text"
                      value={`${calculatedDist} km (${calculatedMinutes} mins)`}
                      disabled
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Route Name / Corridor</label>
                  <input 
                    type="text"
                    value={routeName}
                    onChange={e => setRouteName(e.target.value)}
                    placeholder="e.g. Route 01 — HSR to Koramangala Campus"
                    required
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Description / Key Transit Areas</label>
                  <textarea 
                    value={routeDescription}
                    onChange={e => setRouteDescription(e.target.value)}
                    rows={3}
                    placeholder="e.g. Travels through BTM, HSR Layout, Agara Junction to School Gate #2."
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                {/* Live Calculated Stats Summary */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Path Points Plotted:</span>
                    <strong className="text-slate-900">{drawingPoints.length} vertices</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Total Travelled Distance:</span>
                    <strong className="text-blue-600">{calculatedDist} km</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Approx. Travel Time:</span>
                    <strong className="text-emerald-600">~{calculatedMinutes} minutes</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={drawingPoints.length < 2}
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Route Path</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelDrawing}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Active Routes List (View Mode) */
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-bold text-base text-slate-900">Configured Route Paths</h3>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                    {routes.length} Active
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500">
                  Select a route to view its endpoints or edit its points.
              </p>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
                {routes.map((rt) => {
                  const isSelected = rt.id === activeRouteId;
                  return (
                    <div 
                      key={rt.id}
                      onClick={() => setActiveRouteId(rt.id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isSelected 
                          ? 'bg-blue-50/70 border-blue-300 ring-1 ring-blue-300' 
                          : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-slate-900 text-white">
                              {rt.code}
                            </span>
                            <p className="font-bold text-xs text-slate-900">{rt.name}</p>
                          </div>
                          {rt.description && (
                            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                              {rt.description}
                            </p>
                          )}
                        </div>

                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                          ACTIVE
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-200/60 text-[11px]">
                        <div className="flex items-center gap-3 text-slate-600">
                          <span><strong>{rt.totalDistanceKm}</strong> km</span>
                          <span>•</span>
                          <span><strong>~{rt.estimatedMinutes}</strong> mins</span>
                          <span>•</span>
                          <span className="text-slate-400">{rt.waypoints.length} path pts</span>
                        </div>

                        <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => handleEditRoute(rt)}
                            title="Edit Path Geometry"
                            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {routes.length > 1 && (
                            <button
                              onClick={() => deleteRoute(rt.id)}
                              title="Delete Route"
                              className="p-1.5 rounded-lg bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

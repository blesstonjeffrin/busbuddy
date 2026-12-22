import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { InteractiveMap } from '../common/InteractiveMap';
import { BusDetailsDrawer } from './BusDetailsDrawer';
import { Bus as BusType } from '../../types';
import { 
  Bus, 
  Users, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Megaphone, 
  ChevronRight,
  MapPin,
  Eye
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { 
    buses, 
    stops, 
    setActiveTab
  } = useTransport();

  const [selectedBusForDrawer, setSelectedBusForDrawer] = useState<BusType | null>(null);

  const totalBuses = buses.length;
  const activeTrips = buses.filter(b => b.status === 'on_route' || b.status === 'delayed').length;
  const assignedDriversCount = buses.filter(b => b.driverName).length;
  const delayedBuses = buses.filter(b => b.status === 'delayed' || b.status === 'sos').length;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Welcome Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
            <h1 className="font-heading font-extrabold text-2xl text-slate-900">Transportation Command Center</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time district fleet operations • {totalBuses} Registered Buses • Active Morning Circuits
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('announcements')}
            className="px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all"
          >
            <Megaphone className="w-4 h-4" />
            <span>Broadcast Parent Notice</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Grid (Actionable Level 1 Transport Metrics) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Active Bus Trips */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Active Bus Trips</span>
            <div className="p-2 rounded-2xl bg-blue-50 text-blue-600">
              <Bus className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-extrabold text-3xl text-slate-900">{activeTrips}</span>
            <span className="text-xs text-slate-400">/ {totalBuses} Fleet</span>
          </div>
          <p className="text-[11px] text-emerald-600 font-bold mt-2 flex items-center gap-1">
            <span>● 100% Morning Routes Deployed</span>
          </p>
        </div>

        {/* Assigned Drivers & Operations */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Assigned Drivers</span>
            <div className="p-2 rounded-2xl bg-emerald-50 text-emerald-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-extrabold text-3xl text-slate-900">{assignedDriversCount}</span>
            <span className="text-xs text-slate-400">/ {totalBuses} Vehicles</span>
          </div>
          <p className="text-[11px] text-emerald-700 font-bold mt-2">
            Driver Accounts Verified
          </p>
        </div>

        {/* On-Time Reliability */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">On-Time Performance</span>
            <div className="p-2 rounded-2xl bg-purple-50 text-purple-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-extrabold text-3xl text-slate-900">98.4%</span>
          </div>
          <p className="text-[11px] text-emerald-600 font-bold mt-2">
            Within 3-minute schedule window
          </p>
        </div>

        {/* Safety / Delay Alerts */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Active Route Alerts</span>
            <div className="p-2 rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-extrabold text-3xl text-amber-600">{delayedBuses}</span>
            <span className="text-xs text-slate-400">Monitored</span>
          </div>
          <p className="text-[11px] text-amber-700 font-bold mt-2">
            {delayedBuses > 0 ? 'Traffic slowdown reported' : 'All circuits clear'}
          </p>
        </div>

      </div>

      {/* Main Grid: Multi-Bus Live Map + Active Fleet Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Multi-Bus Live District Map */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              <h3 className="font-heading font-bold text-base text-slate-900">Live District Fleet Map</h3>
            </div>
            
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> On Time
              </span>
              <span className="flex items-center gap-1.5 text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> Delayed
              </span>
            </div>
          </div>

          <div className="h-[460px] w-full rounded-2xl overflow-hidden border border-slate-100">
            <InteractiveMap bus={buses[0]} allBuses={buses} stops={stops} height="100%" />
          </div>
        </div>

        {/* Right Column: Active Fleet Monitoring List */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bus className="w-4 h-4 text-blue-600" />
                <h3 className="font-heading font-bold text-base text-slate-900">Live Active Fleet</h3>
              </div>
              <button 
                onClick={() => setActiveTab('fleet')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
              >
                <span>All Vehicles</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3 mt-4 max-h-[390px] overflow-y-auto pr-1">
              {buses.map((bus) => (
                <div 
                  key={bus.id} 
                  onClick={() => setSelectedBusForDrawer(bus)}
                  className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 hover:bg-blue-50/50 hover:border-blue-200 space-y-2.5 text-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between font-bold">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded-xl bg-blue-100 text-blue-700 font-extrabold text-[11px]">
                        {bus.busNumber}
                      </span>
                      <span className="text-slate-900 group-hover:text-blue-700 transition-colors">
                        {bus.driverName}
                      </span>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      bus.status === 'on_route' ? 'bg-emerald-100 text-emerald-800' :
                      bus.status === 'delayed' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                      bus.status === 'sos' ? 'bg-rose-100 text-rose-800 animate-ping' :
                      'bg-slate-200 text-slate-700'
                    }`}>
                      {bus.status === 'on_route' ? 'On Route' : bus.status === 'delayed' ? 'Delayed' : 'Idle'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                    <div>Route: <strong className="text-slate-800">{bus.routeName.split('—')[0]}</strong></div>
                    <div>Speed: <strong className="text-blue-600">{bus.speedKmH} km/h</strong></div>
                    <div>Next: <strong className="text-slate-800">{bus.nextStopName}</strong></div>
                    <div>ETA: <strong className="text-emerald-600">{bus.etaMinutes > 0 ? `${bus.etaMinutes} mins` : 'Arrived'}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 text-center pt-2 border-t border-slate-100">
            Click any bus to inspect telematics, driver, and live occupancy
          </p>
        </div>

      </div>

      {/* Bus Details Progressive Disclosure Drawer */}
      <BusDetailsDrawer
        bus={selectedBusForDrawer}
        onClose={() => setSelectedBusForDrawer(null)}
      />

    </div>
  );
};

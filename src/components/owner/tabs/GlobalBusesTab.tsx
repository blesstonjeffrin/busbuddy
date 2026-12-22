import React, { useState } from 'react';
import type { Bus } from '../../../types';
import { useTransport } from '../../../context/TransportContext';
import { 
  Bus as BusIcon, 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  Activity, 
  Radio, 
  Gauge, 
  Building2, 
  Eye, 
  Wrench, 
  Phone
} from 'lucide-react';

interface GlobalBusesTabProps {
  onSelectBus: (bus: Bus) => void;
}

export const GlobalBusesTab: React.FC<GlobalBusesTabProps> = ({ onSelectBus }) => {
  const { buses } = useTransport();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBuses = buses.filter(b => 
    b.busNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.schoolName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BusIcon className="w-5 h-5 text-blue-600" />
            <h2 className="font-heading font-extrabold text-xl text-slate-900">National School Fleet Telematics Database</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              61,200 Active Fleet Buses
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Live AIS-140 GPS status, engine diagnostics, insurance validity, and speed governor telemetry</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input 
          type="text"
          placeholder="Search 61,000+ buses by plate number, bus number, school name, driver..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full font-medium text-xs text-slate-900 outline-hidden"
        />
      </div>

      {/* Buses Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Bus Identification</th>
                <th className="p-4">Assigned School</th>
                <th className="p-4">Driver & Contact</th>
                <th className="p-4">Occupancy / Capacity</th>
                <th className="p-4">Speed & Fuel</th>
                <th className="p-4">Telematics Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {filteredBuses.map((bus) => (
                <tr key={bus.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-900 flex items-center gap-3">
                    <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 font-bold">
                      <BusIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm">{bus.busNumber}</p>
                      <p className="text-xs text-slate-400 font-normal">{bus.plateNumber} • {bus.model}</p>
                    </div>
                  </td>

                  <td className="p-4 text-slate-700 font-semibold">{bus.schoolName}</td>

                  <td className="p-4">
                    <p className="font-bold text-slate-900">{bus.driverName}</p>
                    <p className="text-xs text-slate-500">{bus.driverPhone}</p>
                  </td>

                  <td className="p-4 font-bold text-purple-700">
                    {bus.occupancy} / {bus.capacity} Students
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-slate-900">{bus.speedKmH} km/h</span>
                    <span className="block text-[10px] text-blue-600 font-bold">Fuel: {bus.fuelPercent}%</span>
                  </td>

                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      bus.status === 'on_route' ? 'bg-emerald-100 text-emerald-800' :
                      bus.status === 'sos' ? 'bg-rose-100 text-rose-800' :
                      bus.status === 'delayed' ? 'bg-amber-100 text-amber-800' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {bus.status.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <button
                      onClick={() => onSelectBus(bus)}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-2xs flex items-center gap-1 ml-auto"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect Telematics</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

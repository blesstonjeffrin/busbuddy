import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { BusDetailsDrawer } from './BusDetailsDrawer';
import { Bus as BusType } from '../../types';
import { 
  Bus, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Phone, 
  Wrench, 
  Eye,
  CheckCircle2
} from 'lucide-react';

export const AdminFleetManager: React.FC = () => {
  const { buses } = useTransport();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBus, setSelectedBus] = useState<BusType | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const filtered = buses.filter(b => {
    const matchesSearch = 
      b.busNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.routeName.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && b.status === statusFilter;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'on_route':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            On Route
          </span>
        );
      case 'delayed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            Delayed
          </span>
        );
      case 'sos':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            Emergency SOS
          </span>
        );
      case 'idle':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            Available
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading font-extrabold text-2xl text-slate-900">Fleet & Vehicles</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {buses.length} Registered School Buses • Vehicle capacity, driver assignments, and live statuses
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Vehicle</span>
        </button>
      </div>

      {/* Fleet Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Controls Bar: Search & Status Filter Pills */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input 
              type="text" 
              placeholder="Search by bus number, driver, or plate..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              All ({buses.length})
            </button>
            <button
              onClick={() => setStatusFilter('on_route')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'on_route'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              ● On Route ({buses.filter(b => b.status === 'on_route').length})
            </button>
            <button
              onClick={() => setStatusFilter('idle')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'idle'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              ● Available ({buses.filter(b => b.status === 'idle').length})
            </button>
            <button
              onClick={() => setStatusFilter('delayed')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'delayed'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
              }`}
            >
              ● Delayed ({buses.filter(b => b.status === 'delayed').length})
            </button>
          </div>
        </div>

        {/* Primary Clean Fleet Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-5 font-extrabold">Bus / Vehicle</th>
                <th className="py-3.5 px-4 font-extrabold">License Plate</th>
                <th className="py-3.5 px-4 font-extrabold">Assigned Driver</th>
                <th className="py-3.5 px-4 font-extrabold">Occupancy</th>
                <th className="py-3.5 px-4 font-extrabold">Current Status</th>
                <th className="py-3.5 px-5 text-right font-extrabold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-slate-800">
              {filtered.map((bus) => (
                <tr 
                  key={bus.id} 
                  onClick={() => setSelectedBus(bus)}
                  className="hover:bg-blue-50/40 transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-2xl bg-blue-50 text-blue-700 font-extrabold shrink-0">
                        <Bus className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                          {bus.busNumber}
                        </p>
                        <p className="text-[11px] text-slate-400 font-normal">{bus.model}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                    {bus.plateNumber}
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{bus.driverName || 'Unassigned'}</p>
                    <p className="text-[10px] text-slate-400">{bus.driverPhone || '—'}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{bus.occupancy}</span>
                      <span className="text-slate-400">/ {bus.capacity} Seats</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    {getStatusBadge(bus.status)}
                  </td>

                  <td className="py-3.5 px-5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBus(bus);
                        }}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-[11px] flex items-center gap-1 transition-colors shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                        <span>View Details</span>
                      </button>

                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === bus.id ? null : bus.id);
                          }}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          title="More Actions"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {activeMenuId === bus.id && (
                          <div 
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 top-8 w-44 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-20 animate-in fade-in zoom-in-95 duration-150"
                          >
                            {bus.driverPhone && (
                              <a
                                href={`tel:${bus.driverPhone}`}
                                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                              >
                                <Phone className="w-3.5 h-3.5 text-blue-600" />
                                <span>Call Driver</span>
                              </a>
                            )}
                            <button
                              onClick={() => {
                                setSelectedBus(bus);
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                            >
                              <Wrench className="w-3.5 h-3.5 text-slate-500" />
                              <span>Diagnostics</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-xs text-slate-500">
          <span>Showing {filtered.length} of {buses.length} vehicles</span>
          <span className="text-[11px] text-slate-400">Click any row to view complete telematics & route diagnostics</span>
        </div>

      </div>

      {/* Bus Details Progressive Disclosure Drawer */}
      <BusDetailsDrawer
        bus={selectedBus}
        onClose={() => setSelectedBus(null)}
      />

      {/* Add Bus Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-heading font-extrabold text-lg text-slate-900">Add New Fleet Bus</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            {addedSuccess ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl">✓</div>
                <h4 className="font-bold text-slate-900">New Vehicle Registered</h4>
                <p className="text-xs text-slate-500">Bus registered and available for route assignment.</p>
                <button onClick={() => { setAddedSuccess(false); setShowAddModal(false); }} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">Done</button>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Bus Identifier</label>
                  <input type="text" placeholder="e.g. Bus AP-11" className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">License Plate Number</label>
                  <input type="text" placeholder="e.g. TN-01-AB-1011" className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Passenger Capacity</label>
                  <input type="number" defaultValue="40" className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button onClick={() => setShowAddModal(false)} className="px-4 py-2.5 rounded-xl border font-semibold text-slate-700">Cancel</button>
                  <button onClick={() => setAddedSuccess(true)} className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">Register Vehicle</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  ShieldAlert, 
  Radio, 
  Check, 
  Trash2,
  Filter
} from 'lucide-react';

export const ParentNotifications: React.FC = () => {
  const { notifications, markNotificationRead, triggerSimulatedGeofence, triggerSimulatedDelay, triggerSimulatedSOS } = useTransport();
  const [filter, setFilter] = useState<string>('all');

  const filtered = notifications.filter(n => {
    if (filter === 'all') return true;
    return n.category === filter;
  });

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            <h2 className="font-heading font-extrabold text-2xl text-slate-900">Safety & Trip Notifications</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time geofence alerts, NFC student boarding confirmations, and route delay notices.
          </p>
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-1.5 flex-wrap text-xs font-semibold">
          {['all', 'geofence', 'attendance', 'delay', 'emergency'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-full capitalize transition-colors ${
                filter === cat 
                  ? 'bg-blue-600 text-white font-bold shadow-xs' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Simulator Action Panel for Presentation */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-4 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
        <div>
          <p className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">Live Alert Simulator</p>
          <p className="text-xs text-slate-300">Click a button to push a real-time notification into the timeline:</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-xs font-bold">
          <button
            onClick={triggerSimulatedGeofence}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-colors"
          >
            + Geofence Alert
          </button>
          <button
            onClick={triggerSimulatedDelay}
            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white shadow-xs transition-colors"
          >
            + Delay Alert
          </button>
          <button
            onClick={triggerSimulatedSOS}
            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-xs transition-colors"
          >
            + SOS Alert
          </button>
        </div>
      </div>

      {/* Notifications Timeline Feed */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200/80">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="font-bold text-sm text-slate-700">No notifications in this category</p>
            <p className="text-xs mt-1">New trip events will appear here in real time.</p>
          </div>
        ) : (
          filtered.map((n) => {
            let icon = <Info className="w-5 h-5 text-blue-600" />;
            let borderClass = 'border-slate-200/80';
            let bgClass = n.read ? 'bg-white' : 'bg-blue-50/50 border-blue-200';

            if (n.type === 'success') {
              icon = <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
            } else if (n.type === 'warning') {
              icon = <AlertTriangle className="w-5 h-5 text-amber-600" />;
            } else if (n.type === 'danger') {
              icon = <ShieldAlert className="w-5 h-5 text-rose-600" />;
              bgClass = 'bg-rose-50/70 border-rose-200';
            }

            return (
              <div 
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`p-4 rounded-2xl border shadow-2xs transition-all cursor-pointer flex items-start justify-between gap-4 ${bgClass} ${borderClass}`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-white shadow-2xs border border-slate-100 shrink-0 mt-0.5">
                    {icon}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-heading font-bold text-sm text-slate-900">{n.title}</h4>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      )}
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {n.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                    <p className="text-[11px] text-slate-400 mt-2 font-mono">{n.timestamp} • BusBuddy Telematics</p>
                  </div>
                </div>

                {!n.read && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      markNotificationRead(n.id);
                    }}
                    className="text-[11px] font-semibold text-blue-600 hover:underline shrink-0"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};

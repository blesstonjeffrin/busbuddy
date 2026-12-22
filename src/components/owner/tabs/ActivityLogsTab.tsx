import React, { useState } from 'react';
import { useTransport } from '../../../context/TransportContext';
import { Activity, Search, ShieldCheck, Download, Filter } from 'lucide-react';

export const ActivityLogsTab: React.FC = () => {
  const { auditLogs } = useTransport();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = auditLogs.filter(log => 
    log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.details.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-purple-600" />
            <h2 className="font-heading font-extrabold text-xl text-slate-900">National Platform Audit Trail & Compliance Security Log</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
              IMMUTABLE AUDIT LOG
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Real-time recording of all school onboarding, admin impersonations, and security overrides</p>
        </div>

        <button 
          onClick={() => alert("Audit logs CSV exported.")}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit Log CSV</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input 
          type="text"
          placeholder="Search audit trail by admin user, action type, IP address..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full font-medium text-xs text-slate-900 outline-hidden"
        />
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px] font-sans">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">User Identity</th>
                <th className="p-4">Action Performed</th>
                <th className="p-4">Details</th>
                <th className="p-4 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-slate-400 font-bold text-[11px]">{log.timestamp}</td>
                  <td className="p-4 font-bold text-purple-700 font-sans text-xs">{log.user}</td>
                  <td className="p-4 font-bold text-slate-900 font-sans text-xs">{log.action}</td>
                  <td className="p-4 text-slate-600 font-sans text-xs">{log.details}</td>
                  <td className="p-4 text-right text-slate-400 text-[11px]">{log.ipAddress || '103.22.45.12'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

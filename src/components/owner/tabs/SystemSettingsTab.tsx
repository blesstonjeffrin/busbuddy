import React, { useState } from 'react';
import { 
  Settings, 
  Server, 
  Key, 
  Globe, 
  Database, 
  Radio, 
  ShieldAlert, 
  RefreshCw, 
  CheckCircle2, 
  Save,
  MessageSquare
} from 'lucide-react';

export const SystemSettingsTab: React.FC = () => {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [whatsappQuota, setWhatsappQuota] = useState(842000);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-700" />
            <h2 className="font-heading font-extrabold text-xl text-slate-900">National Platform System Configuration</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
              DOMINOVA HQ ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Configure global API gateways, SMS/WhatsApp quotas, Google Maps keys, and database backups</p>
        </div>

        <button 
          onClick={() => alert("Platform System Settings Saved.")}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" />
          <span>Save System Settings</span>
        </button>
      </div>

      {/* Main Settings Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* API & Gateways */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
          <h3 className="font-heading font-bold text-sm text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <Key className="w-4 h-4 text-purple-600" />
            <span>Third-Party Gateway API Credentials</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">WhatsApp Business API Key (Gupshup / Twilio)</label>
              <input 
                type="password"
                value="Demo only"
                readOnly
                className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-slate-700 bg-slate-50"
              />
              <span className="text-[10px] text-emerald-600 font-bold mt-1 block">Quota Remaining: {whatsappQuota.toLocaleString()} msgs / month</span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Google Maps Platform JavaScript SDK Key</label>
              <input 
                type="password"
                value="Demo only"
                readOnly
                className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-slate-700 bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Firebase Cloud Messaging (FCM) Service Account</label>
              <span className="text-emerald-600 font-bold block">✓ FCM Connected for 2.1M Parent Android/iOS Apps</span>
            </div>
          </div>
        </div>

        {/* System Operations & Maintenance Toggle */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
          <h3 className="font-heading font-bold text-sm text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <Server className="w-4 h-4 text-rose-600" />
            <span>Emergency Operations & Maintenance</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 block">Platform Maintenance Mode</span>
                <span className="text-[11px] text-slate-500">Temporarily restrict school admin & parent logins for system upgrades</span>
              </div>

              <button
                onClick={() => setMaintenanceMode(!maintenanceMode)}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${
                  maintenanceMode ? 'bg-rose-600' : 'bg-slate-300'
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                  maintenanceMode ? 'translate-x-6' : 'translate-x-0'
                }`} />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-purple-900 block">Automated Database Snapshot Backup</span>
                <span className="text-[11px] text-purple-700">Last snapshot: 02 Aug 2026 03:00 AM (Point-in-time recovery ready)</span>
              </div>

              <button 
                onClick={() => alert("Manual database backup initialized.")}
                className="px-3 py-1.5 bg-purple-600 text-white font-bold rounded-xl text-xs"
              >
                Backup Now
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

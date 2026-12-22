import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { 
  User, 
  ShieldCheck, 
  Phone, 
  MapPin, 
  Bell, 
  Globe, 
  CheckCircle2, 
  Save, 
  QrCode,
  CreditCard
} from 'lucide-react';

export const ParentProfile: React.FC = () => {
  const { students, driver } = useTransport();
  const student = students[0];

  const [smsAlerts, setSmsAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [whatsAppAlerts, setWhatsAppAlerts] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-900">Student & Safety Settings</h2>
          <p className="text-xs text-slate-500 mt-1">Manage {student.name}'s profile, assigned bus details, and geofence alert channels.</p>
        </div>

        {savedSuccess && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Settings Saved
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Student Digital NFC Badge Preview */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 text-white border border-slate-700 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-700/80 pb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-400">OFFICIAL SMART BADGE</span>
            <span className="text-xs font-bold text-emerald-400">ACTIVE NFC</span>
          </div>

          <div className="flex items-center gap-4">
            <img 
              src={student.photoUrl} 
              alt={student.name} 
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-500/40 shadow-md"
            />
            <div>
              <h3 className="font-heading font-extrabold text-xl">{student.name}</h3>
              <p className="text-xs text-slate-300">{student.grade}</p>
              <p className="text-xs text-blue-400 font-medium">{student.schoolName}</p>
            </div>
          </div>

          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">NFC Badge ID:</span>
              <span className="font-mono font-bold text-amber-300">{student.nfcTagId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Seat Number:</span>
              <span className="font-bold text-white">{student.seatNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Assigned Bus:</span>
              <span className="font-bold text-blue-300">{student.busNumber}</span>
            </div>
          </div>

          <div className="pt-2 text-center text-[10px] text-slate-400">
            Tap badge on {student.busNumber} dashboard reader for automated attendance.
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-heading font-bold text-base text-slate-900 border-b border-slate-100 pb-3">Emergency Contacts</h3>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900">Sarah Sharma (Primary Parent)</p>
                <p className="text-slate-500">+91 98450 12345</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">PRIMARY</span>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900">Rajesh Sharma (Father)</p>
                <p className="text-slate-500">+91 98450 67890</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">SECONDARY</span>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900">Delhi Public School Safety Desk</p>
                <p className="text-slate-500">080-25530100 / 112</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">SCHOOL DESK</span>
            </div>
          </div>
        </div>

      </div>

      {/* Notification Channel Preferences */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="font-heading font-bold text-base text-slate-900 border-b border-slate-100 pb-3">Geofence & Safety Alert Channels</h3>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100">
            <div>
              <p className="font-bold text-slate-900">Push Notifications</p>
              <p className="text-slate-500 text-[11px]">Instant alerts when bus enters 500m geofence zone</p>
            </div>
            <input 
              type="checkbox" 
              checked={pushAlerts} 
              onChange={(e) => setPushAlerts(e.target.checked)} 
              className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100">
            <div>
              <p className="font-bold text-slate-900">SMS Direct Alerts</p>
              <p className="text-slate-500 text-[11px]">Emergency delay notices via mobile text message</p>
            </div>
            <input 
              type="checkbox" 
              checked={smsAlerts} 
              onChange={(e) => setSmsAlerts(e.target.checked)} 
              className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100">
            <div>
              <p className="font-bold text-slate-900">WhatsApp Dispatch Bot</p>
              <p className="text-slate-500 text-[11px]">NFC student boarding check-in confirmations</p>
            </div>
            <input 
              type="checkbox" 
              checked={whatsAppAlerts} 
              onChange={(e) => setWhatsAppAlerts(e.target.checked)} 
              className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/30 flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </div>

    </div>
  );
};

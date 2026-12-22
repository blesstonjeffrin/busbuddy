import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { 
  KeyRound, 
  X, 
  Copy, 
  Check, 
  Bus as BusIcon, 
  ShieldCheck, 
  User, 
  Building2, 
  Info,
  Sparkles,
  Lock,
  Search
} from 'lucide-react';

interface DemoCredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBusPin?: (busNumber: string, pin: string, schoolId?: string) => void;
}

export const DemoCredentialsModal: React.FC<DemoCredentialsModalProps> = ({
  isOpen,
  onClose,
  onSelectBusPin
}) => {
  const { buses, schools } = useTransport();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');

  if (!isOpen) return null;

  const handleCopy = (text: string, keyId: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedKey(keyId);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const filteredBuses = buses.filter(b => 
    b.busNumber.toLowerCase().includes(filterQuery.toLowerCase()) ||
    (b.driverName && b.driverName.toLowerCase().includes(filterQuery.toLowerCase())) ||
    (b.schoolName && b.schoolName.toLowerCase().includes(filterQuery.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div 
        id="demo-credentials-dialog"
        className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-linear-to-r from-blue-600 via-indigo-600 to-blue-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
              <KeyRound className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-black text-lg text-white tracking-tight">
                  Sample Passwords & PIN Reference
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider">
                  Test Credentials
                </span>
              </div>
              <p className="text-xs text-blue-100 font-medium mt-0.5">
                Quick reference for driver 4-digit PINs, parent PIN, and administrator roles
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">

          {/* Quick Summary Banner */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3 text-amber-900">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-bold text-amber-950">Quick Reference Summary:</p>
              <ul className="list-disc list-inside text-amber-800 space-y-0.5 text-[11px] font-medium">
                <li><strong className="text-amber-950">Driver Login:</strong> Select School → Bus Number → 4-Digit PIN. <em>All bus drivers share the <strong>same universal daily PIN</strong>, which the School Admin can change daily at their wish!</em></li>
                <li><strong className="text-amber-950">Transport User (Parent):</strong> Select School → Bus Number → 4-Digit PIN (<code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold">0000</code>)</li>
                <li><strong className="text-amber-950">School Admin / SaaS Platform HQ:</strong> One-click instant login via the role selector portal</li>
              </ul>
            </div>
          </div>

          {/* SECTION 0: Universal Daily Driver PINs (School Admin Controlled) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Universal Daily Driver PINs (By School)</span>
                </h4>
                <p className="text-[11px] text-slate-500 font-medium">
                  Same PIN for all fleet bus drivers in each school. School Admin changes this daily.
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                Active Today
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {schools.map(sch => {
                const dailyPin = sch.dailyDriverPin || '1234';
                const isCopied = copiedKey === `sch-pin-${sch.id}`;

                return (
                  <div 
                    key={sch.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 hover:bg-amber-50/50 hover:border-amber-200 transition-colors flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-extrabold text-slate-900 truncate">{sch.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {sch.city} • <span className="text-amber-800 font-semibold">{sch.dailyDriverPinUpdatedAt || 'Updated today'}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="px-2.5 py-1 rounded-xl bg-white border border-amber-300 font-mono font-black text-sm text-slate-900 shadow-2xs">
                        {dailyPin}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopy(dailyPin, `sch-pin-${sch.id}`)}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
                        title="Copy Daily PIN"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 1: Driver Bus Access PINs */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <BusIcon className="w-4 h-4 text-amber-500" />
                  <span>Driver Bus Access PINs (Active Fleet)</span>
                </h4>
                <p className="text-[11px] text-slate-500 font-medium">
                  Managed by School Admin in "Buses / Driver Management". Click any PIN to copy.
                </p>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search bus or driver..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white w-full sm:w-48"
                />
              </div>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs divide-y divide-slate-100">
              {filteredBuses.slice(0, 8).map((bus) => {
                const busPin = bus.accessPin || '1234';
                const isCopied = copiedKey === `pin-${bus.id}`;

                return (
                  <div 
                    key={bus.id} 
                    className="p-3.5 bg-white hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0">
                        <BusIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-black text-slate-900 truncate">{bus.busNumber}</p>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            bus.accessStatus === 'inactive'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {bus.accessStatus === 'inactive' ? 'Inactive' : 'Active'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">
                          Driver: <strong className="text-slate-700 font-semibold">{bus.driverName || 'Unassigned'}</strong>
                          {bus.driverContact ? ` (${bus.driverContact})` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200/80 font-mono font-black text-sm text-slate-900 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-slate-400" />
                        <span>{busPin}</span>
                      </div>

                      <button
                        onClick={() => handleCopy(busPin, `pin-${bus.id}`)}
                        title="Copy PIN"
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-all active:scale-95"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>

                      {onSelectBusPin && (
                        <button
                          onClick={() => {
                            onSelectBusPin(bus.busNumber, busPin, bus.schoolId);
                            onClose();
                          }}
                          className="px-2.5 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-[11px] transition-all shadow-xs"
                        >
                          Use PIN
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredBuses.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-400">
                  No matching buses found for "{filterQuery}".
                </div>
              )}
            </div>
          </div>

          {/* SECTION 2: Other Role Passwords */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Role Access Credentials</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Transport User (Parent) */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    Transport User (Parent)
                  </span>
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                    3-Step Auth
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-1">
                  <p>School: <strong>Any School (e.g. DPS)</strong></p>
                  <p>Bus: <strong>Select any bus</strong></p>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                    <span className="font-semibold text-slate-700">Required PIN:</span>
                    <button
                      onClick={() => handleCopy('0000', 'parent-pin')}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-300 font-mono font-black text-blue-700 hover:bg-blue-50 flex items-center gap-1"
                    >
                      <span>0000</span>
                      {copiedKey === 'parent-pin' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-slate-400" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* School Admin */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                    School Administrator
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Instant Access
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-1">
                  <p>Role: <strong>School Admin (Dr. Ananya Subramanian)</strong></p>
                  <p>School: <strong>DPS / ABC International</strong></p>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                    <span className="font-semibold text-slate-700">Password / Access:</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px]">
                      One-Click Direct Login
                    </span>
                  </div>
                </div>
              </div>

              {/* SaaS Platform HQ */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                    SaaS Platform Super Admin
                  </span>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                    HQ Console
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-1">
                  <p>Role: <strong>Platform Super Admin (HQ)</strong></p>
                  <p>Scope: <strong>All Schools & Fleet</strong></p>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                    <span className="font-semibold text-slate-700">Password / Access:</span>
                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200 font-bold text-[10px]">
                      One-Click Direct Login
                    </span>
                  </div>
                </div>
              </div>

              {/* Legacy Driver Fallback */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-600" />
                    Legacy / Default Driver Password
                  </span>
                  <span className="text-[10px] font-bold text-slate-600 bg-slate-200 px-2 py-0.5 rounded-full">
                    Fallback
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-1">
                  <p>Driver fallback password (if ever prompted):</p>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                    <span className="font-semibold text-slate-700">Master Password:</span>
                    <button
                      onClick={() => handleCopy('Driver@123', 'driver-pass')}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-300 font-mono font-black text-slate-800 hover:bg-slate-100 flex items-center gap-1"
                    >
                      <span>Driver@123</span>
                      {copiedKey === 'driver-pass' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-slate-400" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span className="text-[11px]">
            Tip: Admins can update any bus PIN in the <strong className="text-slate-800 font-bold">Buses / Driver Management</strong> tab.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

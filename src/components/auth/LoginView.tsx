import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { UserRole } from '../../types';
import { 
  Bus, 
  UserCheck, 
  Building2, 
  ArrowRight, 
  Compass, 
  Globe, 
  Check, 
  AlertCircle,
  KeyRound
} from 'lucide-react';
import { DriverAuthFlow } from '../driver/DriverAuthFlow';
import { TransportUserAuthFlow } from './TransportUserAuthFlow';
import { DemoCredentialsModal } from '../common/DemoCredentialsModal';

export const LoginView: React.FC = () => {
  const { 
    loginUser, 
    transportUserSession,
    loginTransportUserWithSavedSession
  } = useTransport();

  const [selectedRole, setSelectedRole] = useState<UserRole>('parent');
  const [authError, setAuthError] = useState<string | null>(null);
  const [showCredentialsModal, setShowCredentialsModal] = useState<boolean>(false);
  
  // Flags to activate sub-flows
  const [showDriverAuthFlow, setShowDriverAuthFlow] = useState<boolean>(false);
  const [showTransportUserAuthFlow, setShowTransportUserAuthFlow] = useState<boolean>(false);

  const roles: { id: UserRole; title: string; subtitle: string; icon: React.ReactNode }[] = [
    { 
      id: 'parent', 
      title: 'Transport User', 
      subtitle: 'Live Bus Tracking & Status', 
      icon: <UserCheck className="w-5 h-5 text-blue-600" /> 
    },
    { 
      id: 'driver', 
      title: 'Driver', 
      subtitle: 'School, Bus & 4-Digit PIN Access', 
      icon: <Compass className="w-5 h-5 text-amber-600" /> 
    },
    { 
      id: 'admin', 
      title: 'School Admin', 
      subtitle: 'Fleet, Routes & Command Desk', 
      icon: <Building2 className="w-5 h-5 text-emerald-600" /> 
    },
    { 
      id: 'owner', 
      title: 'SaaS Platform HQ', 
      subtitle: 'Multi-Tenant Analytics & Ads', 
      icon: <Globe className="w-5 h-5 text-purple-600" /> 
    },
  ];

  const handleRoleSelectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (selectedRole === 'parent') {
      // Check if user already has saved authorized session
      const hasSaved = loginTransportUserWithSavedSession();
      if (!hasSaved) {
        setShowTransportUserAuthFlow(true);
      }
    } else if (selectedRole === 'driver') {
      setShowDriverAuthFlow(true);
    } else {
      loginUser(selectedRole);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between items-center p-4 sm:p-6 font-sans">
      
      {/* Top Header */}
      <header className="w-full max-w-4xl flex items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-blue-600/20">
            <Bus className="w-5 h-5" />
          </div>
          <span className="font-heading font-extrabold text-xl tracking-tight text-slate-900">BusBuddy</span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowCredentialsModal(true)}
            id="btn-login-view-sample-passwords"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100/90 border border-amber-200 text-amber-900 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
            <span>Sample Passwords & PINs</span>
          </button>
          <span className="hidden sm:inline-block text-xs font-bold text-slate-500 bg-slate-200/70 px-2.5 py-1 rounded-full">
            Multi-School Transportation SaaS
          </span>
        </div>
      </header>

      {/* Main Login / Role Selector or Sub-flows */}
      <main className="w-full max-w-xl my-auto py-6">
        {showDriverAuthFlow ? (
          <DriverAuthFlow onCancel={() => setShowDriverAuthFlow(false)} />
        ) : showTransportUserAuthFlow ? (
          <TransportUserAuthFlow onCancel={() => setShowTransportUserAuthFlow(false)} />
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/60 space-y-6">
            <div className="text-center space-y-1">
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
                Welcome to BusBuddy
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Select your access role to continue
              </p>
            </div>

            {authError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p>{authError}</p>
              </div>
            )}

            <form onSubmit={handleRoleSelectSubmit} className="space-y-6">
              
              {/* Access Role Selector */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <span>Select Access Role</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {roles.map((r) => {
                    const isSelected = selectedRole === r.id;
                    return (
                      <div
                        key={r.id}
                        onClick={() => {
                          setSelectedRole(r.id);
                          setAuthError(null);
                        }}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-blue-50/80 border-blue-600 ring-2 ring-blue-600/30 font-bold shadow-xs'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="shrink-0">{r.icon}</div>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-900 truncate">{r.title}</p>
                            <p className="text-[10px] text-slate-500 font-medium truncate">{r.subtitle}</p>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0 ml-1" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                id="btn-access-portal"
                className={`w-full py-4 rounded-2xl text-white font-heading font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-98 cursor-pointer ${
                  selectedRole === 'driver'
                    ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/30'
                    : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30'
                }`}
              >
                <span>
                  {selectedRole === 'driver' 
                    ? 'Continue to Driver Portal →' 
                    : selectedRole === 'parent'
                    ? (transportUserSession ? `Open Live Bus (${transportUserSession.busNumber}) →` : 'Continue as Transport User →')
                    : `Login to ${roles.find(r => r.id === selectedRole)?.title} →`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </form>

            {selectedRole === 'parent' && transportUserSession && (
              <div className="p-3 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">
                  Saved default: <strong className="text-blue-700 font-bold">{transportUserSession.busNumber}</strong> ({transportUserSession.schoolName})
                </span>
                <span className="text-[10px] font-extrabold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                  Fast Access
                </span>
              </div>
            )}

            {/* Quick Sample Credentials Card */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-950 flex items-center gap-1.5 uppercase tracking-wide">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  <span>Sample Demo Credentials:</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowCredentialsModal(true)}
                  className="text-[11px] font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer"
                >
                  View All Passwords & PINs →
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded-xl bg-white/80 border border-amber-200/60">
                  <p className="text-slate-500 font-medium">Driver Universal PIN:</p>
                  <p className="font-mono font-black text-slate-900 text-xs">PIN: 1234 <span className="font-sans font-normal text-amber-700 font-semibold">(Daily for all buses)</span></p>
                </div>
                <div className="p-2 rounded-xl bg-white/80 border border-amber-200/60">
                  <p className="text-slate-500 font-medium">Transport User (Parent):</p>
                  <p className="font-mono font-black text-slate-900 text-xs">PIN: 0000</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Demo Credentials Modal */}
      <DemoCredentialsModal 
        isOpen={showCredentialsModal}
        onClose={() => setShowCredentialsModal(false)}
      />

      {/* Footer */}
      <footer className="py-2 text-center text-xs text-slate-400 font-medium">
        © 2026 BusBuddy Smart Transportation • Dominova Multi-Tenant Platform
      </footer>

    </div>
  );
};


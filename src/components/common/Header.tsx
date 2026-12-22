import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { 
  Bus, 
  Bell, 
  Radio, 
  RefreshCw,
  LogOut,
  Building2,
  ChevronDown,
  Menu,
  X,
  Plus,
  KeyRound
} from 'lucide-react';
import { DemoCredentialsModal } from './DemoCredentialsModal';

export const Header: React.FC = () => {
  const { 
    currentRole, 
    logoutUser,
    notifications, 
    markNotificationRead, 
    resetSimulation, 
    isTripActive, 
    toggleTripActive,
    busSpeed,
    etaMinutes,
    setActiveTab,
    selectedBus,
    selectedSchool,
    schools,
    setSelectedSchoolId,
    isMobileMenuOpen,
    setIsMobileMenuOpen
  } = useTransport();

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!currentRole) return null;

  const roleNameMap: Record<string, { roleTitle: string; userName: string; avatar: string }> = {
    parent: { roleTitle: `Bus ${selectedBus?.busNumber || 'AP-01'}`, userName: 'Transport User', avatar: 'TU' },
    driver: { roleTitle: 'Driver Cockpit', userName: 'Capt. Ramesh Kumar', avatar: 'RK' },
    admin: { roleTitle: 'School Admin', userName: 'Dr. Ananya Subramanian', avatar: 'AS' },
    owner: { roleTitle: 'SaaS Platform HQ', userName: 'Super Admin', avatar: 'HQ' },
  };

  const currentUser = roleNameMap[currentRole] || { roleTitle: 'User', userName: 'Active User', avatar: 'AU' };

  return (
    <header className="sticky top-6 z-50 h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-6 shrink-0 shadow-xs transition-all">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
        
        {/* Brand & Active School Selector */}
        <div className="flex items-center gap-2 sm:gap-4 lg:gap-6">
          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 -ml-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5 text-slate-800" /> : <Menu className="w-5 h-5 text-slate-800" />}
          </button>

          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-xs">
              <Bus className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg sm:text-xl tracking-tight text-slate-900">BusBuddy</span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                DEMO
              </span>
            </div>
          </div>

          {/* School Context Switcher - Only for Admin / HQ / Driver, NEVER for Parent / Transport User */}
          {currentRole !== 'parent' ? (
            <div className="relative">
              <button
                onClick={() => setShowSchoolDropdown(!showSchoolDropdown)}
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 border border-slate-200/80 text-xs font-bold text-slate-800 transition-all max-w-[130px] xs:max-w-[170px] sm:max-w-xs"
              >
                <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="truncate">{selectedSchool.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-auto" />
              </button>

              {showSchoolDropdown && (
                <div className="absolute left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50">
                  <p className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Select Active School
                  </p>
                  <div className="space-y-1 mt-1">
                    {schools.map((sch) => {
                      const isSelected = sch.id === selectedSchool.id;
                      return (
                        <button
                          key={sch.id}
                          onClick={() => {
                            setSelectedSchoolId(sch.id);
                            setShowSchoolDropdown(false);
                          }}
                          className={`w-full text-left p-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                            isSelected ? 'bg-blue-50 text-blue-700 border border-blue-200 font-bold' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div>
                            <p className="truncate font-bold">{sch.name}</p>
                            <p className="text-[10px] text-slate-400 font-normal">{sch.city}, {sch.state}</p>
                          </div>
                          {isSelected && <span className="text-[10px] font-extrabold bg-blue-600 text-white px-2 py-0.5 rounded-full">ACTIVE</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              <span>{selectedSchool.name}</span>
            </div>
          )}

          {/* Quick Telematics Indicator */}
          <div className="hidden lg:flex items-center gap-2.5 bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg text-xs font-medium text-slate-600">
            <Radio className={`w-3.5 h-3.5 ${isTripActive ? 'text-emerald-500 animate-pulse' : 'text-slate-400'}`} />
            <span>{selectedBus?.busNumber || 'Bus KA-01'}: <strong className="text-blue-600 font-bold">{busSpeed} km/h</strong></span>
            <span className="text-slate-300">•</span>
            <span>ETA: <strong className="text-slate-900 font-bold">{etaMinutes}m</strong></span>

            <button
              onClick={toggleTripActive}
              className={`ml-1 px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                isTripActive ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isTripActive ? 'Pause' : 'Resume'}
            </button>

            <button
              onClick={resetSimulation}
              title="Reset Simulation"
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Header Right Controls */}
        <div className="flex items-center gap-3 md:gap-4">

          {/* Platform Admin + Post Button */}
          {currentRole === 'owner' && (
            <button
              onClick={() => setActiveTab('ads-posts')}
              title="Create Post"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm shadow-blue-600/20 transition-all active:scale-95 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Post</span>
            </button>
          )}

          {/* Sample Passwords & PINs Quick Look */}
          <button
            onClick={() => setShowCredentialsModal(true)}
            id="btn-header-sample-passwords"
            title="View Sample Passwords & Driver PINs"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-900 text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Sample PINs / Passwords</span>
            <span className="sm:hidden">PINs</span>
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => {
                if (currentRole === 'parent') setActiveTab('notifications');
                setShowNotifDropdown(!showNotifDropdown);
              }}
              className="relative p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Quick Preview */}
            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 p-3 z-50">
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-100">
                  <p className="font-bold text-xs text-slate-900">Notifications ({unreadCount} unread)</p>
                  <button 
                    onClick={() => {
                      if (currentRole === 'parent') setActiveTab('notifications');
                      setShowNotifDropdown(false);
                    }} 
                    className="text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    View All
                  </button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {notifications.slice(0, 3).map((n) => (
                    <div 
                      key={n.id} 
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-2.5 rounded-lg text-xs transition-colors cursor-pointer ${n.read ? 'bg-slate-50' : 'bg-blue-50/80 border border-blue-100'}`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="font-bold text-slate-900">{n.title}</span>
                        <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

          {/* Logged in user profile & logout button */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-slate-900 leading-none">{currentUser.userName}</p>
              <p className="text-[10px] font-semibold text-blue-600 mt-0.5">{currentUser.roleTitle}</p>
            </div>

            <div className="relative flex items-center">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-extrabold text-xs shadow-xs">
                {currentUser.avatar}
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></div>
            </div>

            <button
              onClick={logoutUser}
              title="Logout / Switch Account"
              className="ml-1 p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all flex items-center gap-1.5 text-xs font-bold"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>

        </div>

      </div>

      {/* Sample Passwords & PINs Modal */}
      <DemoCredentialsModal
        isOpen={showCredentialsModal}
        onClose={() => setShowCredentialsModal(false)}
      />
    </header>
  );
};

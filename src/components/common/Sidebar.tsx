import React from 'react';
import { useTransport } from '../../context/TransportContext';
import { UserRole } from '../../types';
import { 
  LayoutDashboard, 
  MapPin, 
  Bus, 
  BellRing, 
  User, 
  Navigation, 
  Users, 
  AlertTriangle, 
  Route, 
  Megaphone, 
  BarChart3, 
  Building2, 
  CreditCard, 
  FileCode2,
  LogOut,
  Globe,
  PlusCircle,
  Headphones,
  Settings,
  Sparkles,
  Lock,
  Radio,
  X
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { currentRole, setCurrentRole, activeTab, setActiveTab, isMobileMenuOpen, setIsMobileMenuOpen } = useTransport();

  if (!currentRole) return null;

  interface NavItem {
    id: string;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }

  const roleNavs: Record<UserRole, NavItem[]> = {
    parent: [
      { id: 'dashboard', label: 'My Live Bus', icon: <MapPin className="w-4 h-4 text-blue-600 animate-pulse" />, badge: 'LIVE' },
      { id: 'nearby', label: 'Nearby Buses', icon: <Radio className="w-4 h-4 text-blue-600" />, badge: 'RADAR' },
    ],
    driver: [
      { id: 'dashboard', label: 'Live Bus Tracking', icon: <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />, badge: 'LIVE' },
      { id: 'profile', label: 'My Profile & Details', icon: <User className="w-4 h-4 text-amber-600" /> },
    ],
    admin: [
      { id: 'dashboard', label: 'Command Center', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'fleet', label: 'Fleet & Buses', icon: <Bus className="w-4 h-4" /> },
      { id: 'drivers', label: 'Buses / Driver Management', icon: <Users className="w-4 h-4" /> },
      { id: 'routes', label: 'Route Planner', icon: <Route className="w-4 h-4" /> },
      { id: 'announcements', label: 'Announcements', icon: <Megaphone className="w-4 h-4" /> },
      { id: 'reports', label: 'Analytics & Reports', icon: <BarChart3 className="w-4 h-4" /> },
    ],
    owner: [
      { id: 'saas-overview', label: 'Global Overview', icon: <Globe className="w-4 h-4 text-purple-600" /> },
      { id: 'india-map', label: 'Live India Map', icon: <MapPin className="w-4 h-4 text-blue-600" />, badge: 'HERO' },
      { id: 'school-management', label: 'School Management', icon: <Building2 className="w-4 h-4 text-indigo-600" /> },
      { id: 'onboarding-wizard', label: 'Onboard New School', icon: <PlusCircle className="w-4 h-4 text-emerald-600" />, badge: 'AUTO' },
      { id: 'ads-posts', label: 'Ads / Posts', icon: <Megaphone className="w-4 h-4 text-pink-600" /> },
      { id: 'global-drivers', label: 'Global Drivers', icon: <Users className="w-4 h-4 text-amber-600" /> },
      { id: 'global-buses', label: 'Global Buses', icon: <Bus className="w-4 h-4 text-blue-600" /> },
      { id: 'global-users', label: 'Global Users & Roles', icon: <User className="w-4 h-4 text-slate-700" /> },
      { id: 'access-control', label: 'Access Control', icon: <Lock className="w-4 h-4 text-rose-600" /> },
      { id: 'subscriptions', label: 'Subscriptions & MRR', icon: <CreditCard className="w-4 h-4 text-emerald-600" /> },
      { id: 'support-center', label: 'Support Center', icon: <Headphones className="w-4 h-4 text-sky-600" /> },
      { id: 'system-settings', label: 'System Settings', icon: <Settings className="w-4 h-4 text-slate-600" /> },
      { id: 'activity-logs', label: 'Activity Logs', icon: <FileCode2 className="w-4 h-4 text-purple-600" /> },
      { id: 'ai-analytics', label: 'AI Platform Insights', icon: <Sparkles className="w-4 h-4 text-amber-500" /> },
    ]
  };

  const navItems = roleNavs[currentRole] || [];

  const navContent = (
    <div className="flex flex-col justify-between h-full space-y-6">
      <div className="space-y-6">
        
        {/* Active Trip / Workspace Info Box */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Workspace</span>
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider rounded">
              Active
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Current Role</p>
            <p className="text-sm font-bold text-slate-900 capitalize">{currentRole} Portal</p>
          </div>
        </div>

        {/* Navigation Items Section */}
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 px-1">Navigation</h3>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id || 
                (currentRole === 'owner' && activeTab === 'dashboard' && item.id === 'saas-overview');
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 border border-blue-100 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-500 text-white animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Sidebar Footer Quick Action Button & Status */}
      <div className="pt-4 border-t border-slate-100 space-y-3 shrink-0">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-xs font-semibold text-slate-700">GPS Socket Online</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">120ms</span>
        </div>

        <button
          onClick={() => {
            setCurrentRole(null);
            setIsMobileMenuOpen(false);
          }}
          className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-md shadow-slate-900/10 hover:bg-slate-800 flex items-center justify-center gap-2 transition-all"
        >
          <LogOut className="w-3.5 h-3.5 text-amber-400" />
          <span>Switch Persona</span>
        </button>
      </div>
    </div>
  );

  // Bottom quick bar tabs for mobile
  const bottomNavItems = navItems.slice(0, 4);

  return (
    <>
      {/* Desktop Sidebar (Web UI unchanged) */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col justify-between p-5 shrink-0 z-40 text-slate-900 min-h-[calc(100vh-56px)]">
        {navContent}
      </aside>

      {/* Mobile Drawer Backdrop & Slide-out Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col p-5 overflow-y-auto z-10 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-4 mb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                  BB
                </div>
                <span className="font-bold text-slate-900 text-base">Navigation</span>
              </div>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {navContent}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar for quick access */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-40 px-2 py-1.5 flex items-center justify-around shadow-lg">
        {bottomNavItems.map((item) => {
          const isActive = activeTab === item.id || 
            (currentRole === 'owner' && activeTab === 'dashboard' && item.id === 'saas-overview');
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-bold transition-all min-w-[60px] ${
                isActive ? 'text-blue-600 font-extrabold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? 'bg-blue-50 text-blue-600' : ''}`}>
                {item.icon}
              </div>
              <span className="truncate max-w-[70px] mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};

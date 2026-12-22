import React from 'react';
import { TransportProvider, useTransport } from './context/TransportContext';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { LoginView } from './components/auth/LoginView';

// Parent Views
import { ParentLiveBusView } from './components/parent/ParentLiveBusView';
import { ParentNearbyBus } from './components/parent/ParentNearbyBus';
import { ParentNotifications } from './components/parent/ParentNotifications';

// Driver Views
import { DriverDashboard } from './components/driver/DriverDashboard';
import { DriverProfile } from './components/driver/DriverProfile';

// Admin Views
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminFleetManager } from './components/admin/AdminFleetManager';
import { AdminDriversRoster } from './components/admin/AdminDriversRoster';
import { AdminRoutePlanner } from './components/admin/AdminRoutePlanner';
import { AdminAnnouncements } from './components/admin/AdminAnnouncements';
import { AdminReports } from './components/admin/AdminReports';

// Owner View
import { OwnerDashboard } from './components/owner/OwnerDashboard';

// Common Modals
import { ParentAdModal } from './components/common/ParentAdModal';

const AppContent: React.FC = () => {
  const { currentRole, activeTab } = useTransport();

  if (!currentRole) {
    return <LoginView />;
  }

  const renderActiveView = () => {
    switch (currentRole) {
      case 'parent':
        if (activeTab === 'nearby') return <ParentNearbyBus />;
        if (activeTab === 'notifications') return <ParentNotifications />;
        return <ParentLiveBusView />;

      case 'driver':
        if (activeTab === 'profile') return <DriverProfile />;
        return <DriverDashboard />;

      case 'admin':
        switch (activeTab) {
          case 'dashboard': return <AdminDashboard />;
          case 'fleet': return <AdminFleetManager />;
          case 'drivers': return <AdminDriversRoster />;
          case 'routes': return <AdminRoutePlanner />;
          case 'announcements': return <AdminAnnouncements />;
          case 'reports': return <AdminReports />;
          default: return <AdminDashboard />;
        }

      case 'owner':
        return <OwnerDashboard />;

      default:
        return <ParentLiveBusView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased">
      <Header />
      <div className={`flex flex-1 w-full mx-auto ${currentRole === 'owner' ? 'max-w-[1700px]' : 'max-w-7xl'}`}>
        <Sidebar />
        <main className="flex-1 p-3 sm:p-4 lg:p-6 pb-20 lg:pb-6 overflow-x-hidden min-w-0">
          {renderActiveView()}
        </main>
      </div>

      {/* Global Parent Advertisement Modal Overlay */}
      {currentRole === 'parent' && <ParentAdModal />}
    </div>
  );
};


export default function App() {
  return (
    <TransportProvider>
      <AppContent />
    </TransportProvider>
  );
}

import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import type { Bus, SchoolDistrict } from '../../types';

// Command Center Sub-tabs
import { GlobalOverviewTab } from './tabs/GlobalOverviewTab';
import { IndiaFleetMapTab } from './tabs/IndiaFleetMapTab';
import { SchoolManagementTab } from './tabs/SchoolManagementTab';
import { GlobalDriversTab } from './tabs/GlobalDriversTab';
import { GlobalBusesTab } from './tabs/GlobalBusesTab';
import { GlobalUsersTab } from './tabs/GlobalUsersTab';
import { AccessControlTab } from './tabs/AccessControlTab';
import { SubscriptionsTab } from './tabs/SubscriptionsTab';
import { SupportCenterTab } from './tabs/SupportCenterTab';
import { SystemSettingsTab } from './tabs/SystemSettingsTab';
import { ActivityLogsTab } from './tabs/ActivityLogsTab';
import { AIAnalyticsTab } from './tabs/AIAnalyticsTab';
import { AdsPostsTab } from './tabs/AdsPostsTab';
import { CreateEditAdTab } from './tabs/CreateEditAdTab';

// Drawers & Modals
import { NewSchoolOnboardingModal } from './NewSchoolOnboardingModal';
import { SchoolDetailDrawer } from './SchoolDetailDrawer';
import { LiveBusDriverDrawer } from './LiveBusDriverDrawer';

export const OwnerDashboard: React.FC = () => {
  const { activeTab, setActiveTab, schools, buses, driver: sampleDriver } = useTransport();

  // Drawers & editing state
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<SchoolDistrict | null>(null);
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const [editingAdId, setEditingAdId] = useState<string | null>(null);

  const handleOpenSchoolDetail = (schoolId: string) => {
    const found = schools.find(s => s.id === schoolId);
    if (found) {
      setSelectedSchool(found);
    }
  };

  const handleOpenBusDetail = (bus: Bus) => {
    setSelectedBus(bus);
  };

  return (
    <div className="w-full min-h-screen text-slate-900 animate-in fade-in duration-200">
      
      {/* Tab Switch Router */}
      {activeTab === 'saas-overview' && (
        <GlobalOverviewTab 
          onOpenWizard={() => setIsWizardOpen(true)}
          onOpenSchoolDetail={handleOpenSchoolDetail}
        />
      )}

      {activeTab === 'india-map' && (
        <IndiaFleetMapTab 
          onSelectBus={handleOpenBusDetail}
          onSelectSchool={handleOpenSchoolDetail}
        />
      )}

      {(activeTab === 'school-management' || activeTab === 'onboarding-wizard') && (
        <SchoolManagementTab 
          onOpenWizard={() => setIsWizardOpen(true)}
          onOpenSchoolDetail={handleOpenSchoolDetail}
        />
      )}

      {activeTab === 'ads-posts' && (
        <AdsPostsTab 
          onNavigateToCreate={() => {
            setEditingAdId(null);
            setActiveTab('create-post');
          }}
          onEditAd={(adId) => {
            setEditingAdId(adId);
            setActiveTab('create-post');
          }}
        />
      )}

      {activeTab === 'create-post' && (
        <CreateEditAdTab 
          adIdToEdit={editingAdId}
          onFinished={() => {
            setEditingAdId(null);
            setActiveTab('ads-posts');
          }}
        />
      )}

      {activeTab === 'global-drivers' && (
        <GlobalDriversTab onSelectBus={handleOpenBusDetail} />
      )}

      {activeTab === 'global-buses' && (
        <GlobalBusesTab onSelectBus={handleOpenBusDetail} />
      )}

      {activeTab === 'global-users' && (
        <GlobalUsersTab />
      )}

      {activeTab === 'access-control' && (
        <AccessControlTab />
      )}

      {activeTab === 'subscriptions' && (
        <SubscriptionsTab />
      )}

      {activeTab === 'support-center' && (
        <SupportCenterTab />
      )}

      {activeTab === 'system-settings' && (
        <SystemSettingsTab />
      )}

      {activeTab === 'activity-logs' && (
        <ActivityLogsTab />
      )}

      {activeTab === 'ai-analytics' && (
        <AIAnalyticsTab />
      )}

      {/* Fallback default */}
      {!['saas-overview', 'india-map', 'school-management', 'onboarding-wizard', 'ads-posts', 'create-post', 'global-drivers', 'global-buses', 'global-users', 'access-control', 'subscriptions', 'support-center', 'system-settings', 'activity-logs', 'ai-analytics'].includes(activeTab) && (
        <GlobalOverviewTab 
          onOpenWizard={() => setIsWizardOpen(true)}
          onOpenSchoolDetail={handleOpenSchoolDetail}
        />
      )}

      {/* Onboarding Wizard Modal */}
      <NewSchoolOnboardingModal 
        isOpen={isWizardOpen || activeTab === 'onboarding-wizard'} 
        onClose={() => {
          setIsWizardOpen(false);
          if (activeTab === 'onboarding-wizard') {
            setActiveTab('school-management');
          }
        }} 
      />

      {/* School Detail Drawer */}
      <SchoolDetailDrawer 
        school={selectedSchool} 
        onClose={() => setSelectedSchool(null)} 
      />

      {/* Live Bus & Driver Telematics Drawer */}
      <LiveBusDriverDrawer 
        bus={selectedBus} 
        driver={sampleDriver}
        onClose={() => setSelectedBus(null)} 
      />

    </div>
  );
};


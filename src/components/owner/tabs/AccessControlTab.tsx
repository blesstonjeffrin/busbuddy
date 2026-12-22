import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Key, 
  UserCheck, 
  Plus, 
  Check, 
  X,
  Building2,
  Bus,
  Users
} from 'lucide-react';

export const AccessControlTab: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState('super_admin');

  const roles = [
    { id: 'super_admin', title: 'Dominova Super Admin', desc: 'Unrestricted full platform control across all 10,000+ school districts.', usersCount: 4 },
    { id: 'support_l2', title: 'Support Tier 2 Specialist', desc: 'Can inspect telematics, impersonate school admin, read audit logs.', usersCount: 18 },
    { id: 'billing_admin', title: 'SaaS Finance & Billing Admin', desc: 'Manage Razorpay subscriptions, invoices, and tenant plans.', usersCount: 6 },
    { id: 'telematics_eng', title: 'Hardware Telematics Engineer', desc: 'Manage GPS hardware protocols, socket streams, and driver pings.', usersCount: 12 }
  ];

  const [permissions, setPermissions] = useState({
    'school:create': true,
    'school:delete': true,
    'impersonate:admin': true,
    'telematics:override': true,
    'billing:manage': true,
    'audit:export': true,
    'driver:suspend': true,
    'national:sos': true
  });

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-600" />
            <h2 className="font-heading font-extrabold text-xl text-slate-900">Role-Based Access Control (RBAC) & Permissions Matrix</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
              FINE-GRAINED SECURITY
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Configure role scopes, API security tokens, and Dominova HQ team permissions</p>
        </div>

        <button 
          onClick={() => alert("New RBAC Role template created.")}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Create Custom RBAC Role</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Role List */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="font-bold text-sm text-slate-900">Platform Staff Roles</h3>
          
          {roles.map((r) => (
            <div
              key={r.id}
              onClick={() => setSelectedRole(r.id)}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                selectedRole === r.id ? 'border-purple-600 bg-purple-50/70 shadow-sm' : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-extrabold text-sm text-slate-900">{r.title}</h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {r.usersCount} Members
                </span>
              </div>
              <p className="text-xs text-slate-500">{r.desc}</p>
            </div>
          ))}
        </div>

        {/* Right: Permission Matrix Toggles */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-heading font-extrabold text-base text-slate-900">Permission Matrix for: <span className="text-purple-700">{roles.find(r => r.id === selectedRole)?.title}</span></h3>
            <p className="text-xs text-slate-500">Toggle operational scopes for team members assigned to this role.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {Object.entries(permissions).map(([key, isGranted]) => (
              <div key={key} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-slate-900 block">{key}</span>
                  <span className="text-[11px] text-slate-500">
                    {key === 'school:create' ? 'Auto-provision new school tenant databases' :
                     key === 'school:delete' ? 'Permanently purge school district data' :
                     key === 'impersonate:admin' ? 'Login into school dashboard as Principal' :
                     key === 'telematics:override' ? 'Dispatch remote GPS pings & engine overrides' :
                     key === 'national:sos' ? 'Send nationwide emergency broadcast alerts' :
                     'Standard operational system permission'}
                  </span>
                </div>

                <button
                  onClick={() => togglePermission(key as any)}
                  className={`w-11 h-6 rounded-full p-1 transition-colors ${
                    isGranted ? 'bg-purple-600' : 'bg-slate-300'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                    isGranted ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => alert("RBAC Permissions updated successfully across security gateway.")}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md"
            >
              Save RBAC Policy Matrix
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};

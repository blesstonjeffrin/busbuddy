import React, { useState } from 'react';
import type { SchoolDistrict } from '../../types';
import { useTransport } from '../../context/TransportContext';
import { 
  X, 
  Building2, 
  UserCheck, 
  ShieldAlert, 
  CreditCard, 
  Bus, 
  Users, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Activity, 
  KeyRound, 
  UserCog, 
  Trash2, 
  Ban, 
  CheckCircle2, 
  ExternalLink,
  Edit3
} from 'lucide-react';

interface SchoolDetailDrawerProps {
  school: SchoolDistrict | null;
  onClose: () => void;
}

export const SchoolDetailDrawer: React.FC<SchoolDetailDrawerProps> = ({ school, onClose }) => {
  const { setCurrentRole, setSelectedSchoolId, updateSchool, deleteSchool, buses, auditLogs } = useTransport();
  const [activeTab, setActiveTab] = useState<'overview' | 'fleet' | 'students' | 'logs'>('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: school?.name || '',
    adminContact: school?.adminContact || '',
    contactEmail: school?.contactEmail || '',
    plan: school?.plan || 'Enterprise'
  });

  if (!school) return null;

  const schoolBuses = buses.filter(b => b.schoolName.toLowerCase().includes(school.name.toLowerCase().split(' ')[0]));

  const handleImpersonate = () => {
    setSelectedSchoolId(school.id);
    setCurrentRole('admin');
  };

  const handleToggleSuspend = () => {
    const nextStatus = school.status === 'suspended' ? 'active' : 'suspended';
    updateSchool(school.id, { status: nextStatus });
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to permanently purge school district tenant: "${school.name}"? This action cannot be undone.`)) {
      deleteSchool(school.id);
      onClose();
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchool(school.id, {
      name: editData.name,
      adminContact: editData.adminContact,
      contactEmail: editData.contactEmail,
      plan: editData.plan as any
    });
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">
        
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 to-purple-950 text-white flex items-center justify-between border-b border-purple-900">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center font-extrabold text-purple-300 shadow-md">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-extrabold text-lg text-white">{school.name}</h3>
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  school.status === 'active' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                  school.status === 'suspended' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                  'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {school.status}
                </span>
              </div>
              <p className="text-xs text-purple-200 mt-0.5">{school.city}, {school.state} • Tenant ID: {school.id}</p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Impersonation & Command Bar */}
        <div className="p-4 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={handleImpersonate}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
            >
              <UserCog className="w-4 h-4 text-amber-300" />
              <span>Login As School Admin</span>
            </button>

            <button
              onClick={() => alert(`Password reset link dispatched to ${school.contactEmail}`)}
              className="px-3 py-2 bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 font-bold rounded-xl flex items-center gap-1 transition-all"
            >
              <KeyRound className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Password</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleSuspend}
              className={`px-3 py-2 font-bold rounded-xl flex items-center gap-1 transition-all ${
                school.status === 'suspended'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-300 hover:bg-amber-200'
              }`}
            >
              {school.status === 'suspended' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
              <span>{school.status === 'suspended' ? 'Activate Tenant' : 'Suspend Tenant'}</span>
            </button>

            <button
              onClick={handleDelete}
              className="p-2 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl transition-all"
              title="Delete School District"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Drawer Inner Navigation Tabs */}
        <div className="flex overflow-x-auto border-b border-slate-200 bg-white px-3 sm:px-5 shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all ${
              activeTab === 'overview' ? 'border-purple-600 text-purple-700' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            School Profile
          </button>
          <button
            onClick={() => setActiveTab('fleet')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all ${
              activeTab === 'fleet' ? 'border-purple-600 text-purple-700' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Fleet & Buses ({school.busesCount})
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all ${
              activeTab === 'students' ? 'border-purple-600 text-purple-700' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Students & Parents
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all ${
              activeTab === 'logs' ? 'border-purple-600 text-purple-700' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Tenant Audit Logs
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Edit Mode Toggle Form */}
              {isEditing ? (
                <form onSubmit={handleSaveEdit} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4 text-xs">
                  <h4 className="font-bold text-slate-900">Edit School Information</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">School Name</label>
                      <input 
                        type="text" 
                        value={editData.name} 
                        onChange={e => setEditData({...editData, name: e.target.value})}
                        className="w-full p-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">SaaS Plan Tier</label>
                      <select 
                        value={editData.plan} 
                        onChange={e => setEditData({...editData, plan: e.target.value as any})}
                        className="w-full p-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                      >
                        <option value="Basic">Basic Tier</option>
                        <option value="Pro">Pro Tier</option>
                        <option value="Enterprise">Enterprise Tier</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Principal / Admin Contact</label>
                      <input 
                        type="text" 
                        value={editData.adminContact} 
                        onChange={e => setEditData({...editData, adminContact: e.target.value})}
                        className="w-full p-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Contact Email</label>
                      <input 
                        type="email" 
                        value={editData.contactEmail} 
                        onChange={e => setEditData({...editData, contactEmail: e.target.value})}
                        className="w-full p-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button 
                      type="button" 
                      onClick={() => setIsEditing(false)} 
                      className="px-3 py-1.5 rounded-xl border border-slate-300 font-bold text-slate-700"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="px-4 py-1.5 rounded-xl bg-purple-600 text-white font-bold"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/90 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Subscription Tier</span>
                    <div className="flex items-center gap-2 my-1">
                      <span className="font-heading font-extrabold text-xl text-purple-700">{school.plan} Tier</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                        ₹{school.mrrAmount.toLocaleString('en-IN')}/mo MRR
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">Joined Platform: {school.joinedDate} • Billing Auto-Renews</p>
                  </div>

                  <button 
                    onClick={() => setIsEditing(true)}
                    className="p-2 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs flex items-center gap-1 hover:bg-slate-100"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-purple-600" />
                    <span>Edit Profile</span>
                  </button>
                </div>
              )}

              {/* Core Metrics Grid */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <span className="text-xs text-slate-500 font-medium block">Active Buses</span>
                  <span className="font-heading font-extrabold text-2xl text-blue-600 my-1 block">{school.busesCount}</span>
                  <span className="text-[10px] text-emerald-600 font-bold">100% Telematics OK</span>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <span className="text-xs text-slate-500 font-medium block">Enrolled Students</span>
                  <span className="font-heading font-extrabold text-2xl text-purple-600 my-1 block">{school.studentsCount}</span>
                  <span className="text-[10px] text-slate-400 font-bold">Smart NFC Active</span>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <span className="text-xs text-slate-500 font-medium block">Monthly Revenue</span>
                  <span className="font-heading font-extrabold text-2xl text-slate-900 my-1 block">₹{(school.mrrAmount / 1000).toFixed(0)}k</span>
                  <span className="text-[10px] text-emerald-600 font-bold">Paid via Razorpay</span>
                </div>
              </div>

              {/* Contact & Leadership Info */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <h4 className="font-heading font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">Leadership & Contacts</h4>
                
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium block">Principal / Admin Contact</span>
                    <span className="font-bold text-slate-900 mt-0.5 block">{school.adminContact}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium block">Contact Email</span>
                    <span className="font-bold text-blue-600 mt-0.5 block">{school.contactEmail}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium block">School Location</span>
                    <span className="font-bold text-slate-900 mt-0.5 block">{school.city}, {school.state}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium block">Support SLA Level</span>
                    <span className="font-bold text-emerald-600 mt-0.5 block">24/7 Dedicated Account Manager</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'fleet' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-slate-900">Registered Fleet Buses</h4>
                <span className="text-xs text-slate-500">{schoolBuses.length} Active Fleet Vehicles</span>
              </div>

              <div className="space-y-3">
                {schoolBuses.map((b) => (
                  <div key={b.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-blue-100 text-blue-700 font-bold">
                        <Bus className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{b.busNumber}</p>
                        <p className="text-slate-500">{b.plateNumber} • Driver: {b.driverName}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-bold text-slate-900">{b.speedKmH} km/h</span>
                      <p className="text-emerald-600 font-bold">{b.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200">
                <h4 className="font-bold text-purple-900 text-sm mb-1">Student Smart Card Telematics</h4>
                <p className="text-purple-700">
                  {school.studentsCount} students are issued NFC smart badges synced with BusBuddy parent notification engine.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="space-y-2 text-xs font-mono">
              {auditLogs.slice(0, 8).map((log) => (
                <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>{log.user}</span>
                    <span className="text-slate-400">{log.timestamp}</span>
                  </div>
                  <p className="text-slate-600 font-sans mt-0.5">{log.action}</p>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

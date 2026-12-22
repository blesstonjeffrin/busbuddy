import React, { useState } from 'react';
import type { Bus } from '../../../types';
import { useTransport } from '../../../context/TransportContext';
import { 
  Users, 
  Search, 
  Phone, 
  ShieldCheck, 
  KeyRound, 
  Star, 
  Building2, 
  Bus as BusIcon,
  AtSign,
  UserPlus,
  Check,
  X,
  Lock,
  Eye,
  EyeOff,
  AlertCircle
} from 'lucide-react';

interface GlobalDriversTabProps {
  onSelectBus: (bus: Bus) => void;
}

export const GlobalDriversTab: React.FC<GlobalDriversTabProps> = () => {
  const { 
    driverAccounts, 
    schools, 
    buses, 
    adminCreateDriverAccount, 
    resetDriverPasswordSecurely, 
    isUsernameAvailable 
  } = useTransport();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'registered' | 'national'>('registered');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [resetModalDriverId, setResetModalDriverId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add form state
  const [addForm, setAddForm] = useState({
    name: '',
    phone: '',
    username: '',
    password: '',
    organizationId: schools[0]?.id || '',
    conductorName: '',
    conductorPhone: '',
    assignedBusNumber: buses[0]?.busNumber || ''
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const filteredRegistered = driverAccounts.filter(drv => 
    drv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (drv.username && drv.username.toLowerCase().includes(searchQuery.toLowerCase())) ||
    drv.phone.includes(searchQuery) ||
    drv.driverId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (drv.assignedBusNumber && drv.assignedBusNumber.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!addForm.name.trim() || !addForm.phone.trim()) {
      setErrorMsg('Driver name and phone are required.');
      return;
    }

    const cleanUsername = addForm.username.trim().toLowerCase();
    if (!cleanUsername) {
      setErrorMsg('Username is required.');
      return;
    }

    if (!isUsernameAvailable(cleanUsername)) {
      setErrorMsg(`Username "${cleanUsername}" is already taken.`);
      return;
    }

    if (!addForm.password.trim() || addForm.password.trim().length < 4) {
      setErrorMsg('Password must be at least 4 characters.');
      return;
    }

    const res = adminCreateDriverAccount({
      name: addForm.name.trim(),
      phone: addForm.phone.trim(),
      username: cleanUsername,
      password: addForm.password.trim(),
      organizationId: addForm.organizationId,
      conductorName: addForm.conductorName.trim() || undefined,
      conductorPhone: addForm.conductorPhone.trim() || undefined,
      assignedBusNumber: addForm.assignedBusNumber.trim() || undefined
    });

    if (res.success) {
      setShowAddModal(false);
      showToast(`Driver account "${cleanUsername}" created successfully.`);
    } else {
      setErrorMsg(res.error || 'Failed to create account.');
    }
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!resetModalDriverId) return;
    if (!newPassword.trim() || newPassword.trim().length < 4) {
      setErrorMsg('Password must be at least 4 characters.');
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    const res = resetDriverPasswordSecurely(resetModalDriverId, newPassword.trim());
    if (res.success) {
      setResetModalDriverId(null);
      setNewPassword('');
      setConfirmPassword('');
      showToast('Driver password reset successfully.');
    } else {
      setErrorMsg(res.error || 'Failed to reset password.');
    }
  };

  const selectedResetDriver = driverAccounts.find(d => d.id === resetModalDriverId);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Toast */}
      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-600 text-white shadow-lg flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
            <Check className="w-5 h-5 bg-white/20 p-1 rounded-full shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-white/80 hover:text-white p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading font-extrabold text-2xl text-slate-900">National Driver Database & Accounts</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {driverAccounts.length} Registered Platform Drivers Across All Connected Schools
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setAddForm({
                name: '',
                phone: '',
                username: '',
                password: '',
                organizationId: schools[0]?.id || '',
                conductorName: '',
                conductorPhone: '',
                assignedBusNumber: buses[0]?.busNumber || ''
              });
              setErrorMsg(null);
              setShowAddModal(true);
            }}
            className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-98 text-slate-950 font-heading font-extrabold text-xs shadow-md shadow-amber-500/20 flex items-center gap-2 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Driver Account</span>
          </button>
        </div>
      </div>

      {/* Sub Tabs & Search */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setActiveSubTab('registered')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'registered' 
                ? 'bg-white text-slate-950 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Active Accounts ({driverAccounts.length})
          </button>
          <button
            onClick={() => setActiveSubTab('national')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'national' 
                ? 'bg-white text-slate-950 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            National Telematics Roster
          </button>
        </div>

        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search by driver name, username, mobile, ID..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-400 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
          />
        </div>
      </div>

      {/* Tab 1: Registered Accounts */}
      {activeSubTab === 'registered' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRegistered.map((drv) => {
            const school = schools.find(s => s.id === drv.organizationId);
            return (
              <div key={drv.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-900 font-extrabold flex items-center justify-center text-sm shadow-xs shrink-0">
                        {drv.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-heading font-extrabold text-sm text-slate-900">{drv.name}</h3>
                        <div className="inline-flex items-center gap-1 text-xs font-mono font-bold text-blue-600 mt-0.5">
                          <AtSign className="w-3 h-3 text-blue-500" />
                          <span>{drv.username || 'unassigned'}</span>
                        </div>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active
                    </span>
                  </div>

                  <div className="mt-4 p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-medium">Driver ID:</span>
                      <span className="font-mono font-bold text-slate-800">{drv.driverId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-medium">Mobile:</span>
                      <span className="font-semibold text-slate-900">{drv.phone}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-medium">School:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[140px]">{school?.name || drv.organizationId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-medium">Assigned Bus:</span>
                      <span className="font-bold text-amber-800">{drv.assignedBusNumber || 'None'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <a 
                    href={`tel:${drv.phone}`}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Call</span>
                  </a>

                  <button
                    onClick={() => {
                      setResetModalDriverId(drv.id);
                      setNewPassword('');
                      setConfirmPassword('');
                      setErrorMsg(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-extrabold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                    <span>Reset Password</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: National Telematics */}
      {activeSubTab === 'national' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { id: 'n-1', name: 'Gurpreet Singh', phone: '+91 98110 44556', license: 'HMV-DL-2016-100492', exp: 18, bus: 'Bus DL-01 (#101)', rating: 4.92, trips: 2140 },
            { id: 'n-2', name: 'Suresh Gowda', phone: '+91 98452 33221', license: 'HMV-KA-2019-332211', exp: 11, bus: 'Bus MH-12 (#108)', rating: 4.88, trips: 1420 },
            { id: 'n-3', name: 'Vikram Yadav', phone: '+91 98200 11223', license: 'HMV-MH-2012-992210', exp: 22, bus: 'Bus KA-05 (#112)', rating: 4.95, trips: 3100 },
          ].map(d => (
            <div key={d.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading font-extrabold text-sm text-slate-900">{d.name}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{d.license}</p>
                </div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {d.exp} Yrs Exp
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 block font-bold">RATING</span>
                  <span className="font-extrabold text-amber-600 flex items-center justify-center gap-0.5 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {d.rating}
                  </span>
                </div>
                <div className="p-2 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 block font-bold">SAFETY</span>
                  <span className="font-extrabold text-emerald-600 mt-0.5 block">98/100</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 block font-bold">TRIPS</span>
                  <span className="font-extrabold text-slate-800 mt-0.5 block">{d.trips}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-heading font-extrabold text-lg text-slate-900">Add Driver Account (Super Admin)</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">School / Organization *</label>
                <select
                  value={addForm.organizationId}
                  onChange={(e) => setAddForm({ ...addForm, organizationId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                >
                  {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Driver Name *</label>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value, username: addForm.username || e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '_') })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mobile *</label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Username *</label>
                  <input
                    type="text"
                    placeholder="e.g. ramesh_k"
                    value={addForm.username}
                    onChange={(e) => setAddForm({ ...addForm, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Initial Password *</label>
                  <input
                    type="password"
                    placeholder="Min 4 chars"
                    value={addForm.password}
                    onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetModalDriverId && selectedResetDriver && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-amber-600" />
                <h3 className="font-heading font-extrabold text-base text-slate-900">Reset Driver Password</h3>
              </div>
              <button onClick={() => setResetModalDriverId(null)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Reset password for <strong>{selectedResetDriver.name}</strong> ({selectedResetDriver.username})
            </p>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleResetSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">New Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 4 chars)"
                    className="w-full pl-3 pr-9 py-2 rounded-xl border border-slate-300 font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 p-1"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Confirm New Password *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResetModalDriverId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                >
                  Reset Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

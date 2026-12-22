import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { Bus as BusType } from '../../types';
import { 
  Bus as BusIcon, 
  Users, 
  Plus, 
  Search, 
  Phone, 
  ShieldCheck, 
  KeyRound, 
  Edit3, 
  Lock, 
  Check, 
  X, 
  AlertCircle, 
  UserCheck, 
  Building2, 
  Eye, 
  EyeOff, 
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Filter,
  CheckCircle2,
  Info,
  Calendar,
  RefreshCw,
  Copy
} from 'lucide-react';
import { DemoCredentialsModal } from '../common/DemoCredentialsModal';

export const AdminDriversRoster: React.FC = () => {
  const { 
    buses, 
    schools,
    addBusWithDriver,
    updateBusAndDriver,
    changeBusAccessPin,
    updateDailyDriverPin,
    toggleBusAccessStatus
  } = useTransport();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterSchool, setFilterSchool] = useState<string>('all');
  const [revealedPins, setRevealedPins] = useState<{ [busId: string]: boolean }>({});

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBus, setEditingBus] = useState<BusType | null>(null);
  const [pinResetBus, setPinResetBus] = useState<BusType | null>(null);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [showDailyPinModal, setShowDailyPinModal] = useState(false);

  // Daily Universal Driver PIN State
  const [selectedSchoolForPin, setSelectedSchoolForPin] = useState<string>(schools[0]?.id || 'sch-1');
  const [dailyPinInput, setDailyPinInput] = useState<string>('1234');
  const [dailyPinError, setDailyPinError] = useState<string | null>(null);
  const [isDailyPinRevealed, setIsDailyPinRevealed] = useState<boolean>(true);
  const [isDailyPinCopied, setIsDailyPinCopied] = useState<boolean>(false);
  const [applyPinToAllBuses, setApplyPinToAllBuses] = useState<boolean>(true);

  // Form states - Add Bus & Driver
  const [formData, setFormData] = useState({
    schoolId: schools[0]?.id || 'sch-1',
    busNumber: '',
    driverName: '',
    driverContact: '',
    conductorName: '',
    conductorContact: '',
    accessPin: '',
    plateNumber: '',
    capacity: 40,
    model: 'Tata Starbus Skool 40S'
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states - Edit Bus & Driver
  const [editFormData, setEditFormData] = useState({
    busNumber: '',
    plateNumber: '',
    driverName: '',
    driverContact: '',
    conductorName: '',
    conductorContact: '',
    capacity: 40,
    model: ''
  });
  const [editErrors, setEditErrors] = useState<{ [key: string]: string }>({});

  // Form state - Reset PIN
  const [newPin, setNewPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const togglePinReveal = (busId: string) => {
    setRevealedPins(prev => ({
      ...prev,
      [busId]: !prev[busId]
    }));
  };

  // Filter buses
  const filteredBuses = buses.filter(bus => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      bus.busNumber.toLowerCase().includes(q) ||
      (bus.driverName && bus.driverName.toLowerCase().includes(q)) ||
      (bus.driverContact && bus.driverContact.includes(q)) ||
      (bus.driverPhone && bus.driverPhone.includes(q)) ||
      (bus.conductorName && bus.conductorName.toLowerCase().includes(q)) ||
      (bus.conductorContact && bus.conductorContact.includes(q)) ||
      (bus.plateNumber && bus.plateNumber.toLowerCase().includes(q));

    const matchesSchool = filterSchool === 'all' || 
      bus.schoolId === filterSchool || 
      (schools.find(s => s.id === filterSchool)?.name.toLowerCase() === bus.schoolName?.toLowerCase());

    return matchesSearch && matchesSchool;
  });

  // Open Add Modal
  const handleOpenAddModal = () => {
    // Generate a random 4-digit PIN default
    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    setFormData({
      schoolId: schools[0]?.id || 'sch-1',
      busNumber: '',
      driverName: '',
      driverContact: '',
      conductorName: '',
      conductorContact: '',
      accessPin: randomPin,
      plateNumber: '',
      capacity: 40,
      model: 'Tata Starbus Skool 40S'
    });
    setFormErrors({});
    setShowAddModal(true);
  };

  // Submit Add Bus & Driver
  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};

    if (!formData.busNumber.trim()) errors.busNumber = 'Bus Number is required.';
    if (!formData.driverName.trim()) errors.driverName = 'Driver Name is required.';
    if (!formData.driverContact.trim()) errors.driverContact = 'Driver Contact Number is required.';
    if (!formData.accessPin.trim() || !/^\d{4}$/.test(formData.accessPin.trim())) {
      errors.accessPin = '4-Digit Driver Access PIN must be exactly 4 numeric digits.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const result = addBusWithDriver({
      schoolId: formData.schoolId,
      busNumber: formData.busNumber,
      driverName: formData.driverName,
      driverContact: formData.driverContact,
      conductorName: formData.conductorName || undefined,
      conductorContact: formData.conductorContact || undefined,
      accessPin: formData.accessPin,
      plateNumber: formData.plateNumber || undefined,
      capacity: Number(formData.capacity) || 40,
      model: formData.model || undefined
    });

    if (result.success) {
      setShowAddModal(false);
      showToast(`Successfully registered Bus ${formData.busNumber.toUpperCase()} with Driver ${formData.driverName}!`);
    } else {
      setFormErrors({ general: result.error || 'Failed to add bus.' });
    }
  };

  // Open Edit Modal
  const handleOpenEditModal = (bus: BusType) => {
    setEditingBus(bus);
    setEditFormData({
      busNumber: bus.busNumber,
      plateNumber: bus.plateNumber || '',
      driverName: bus.driverName || '',
      driverContact: bus.driverContact || bus.driverPhone || '',
      conductorName: bus.conductorName || '',
      conductorContact: bus.conductorContact || bus.conductorPhone || '',
      capacity: bus.capacity || 40,
      model: bus.model || ''
    });
    setEditErrors({});
  };

  // Submit Edit
  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBus) return;

    const errors: { [key: string]: string } = {};
    if (!editFormData.busNumber.trim()) errors.busNumber = 'Bus Number is required.';
    if (!editFormData.driverName.trim()) errors.driverName = 'Driver Name is required.';
    if (!editFormData.driverContact.trim()) errors.driverContact = 'Driver Contact is required.';

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    const result = updateBusAndDriver(editingBus.id, {
      busNumber: editFormData.busNumber,
      plateNumber: editFormData.plateNumber,
      driverName: editFormData.driverName,
      driverContact: editFormData.driverContact,
      conductorName: editFormData.conductorName,
      conductorContact: editFormData.conductorContact,
      capacity: Number(editFormData.capacity) || 40,
      model: editFormData.model
    });

    if (result.success) {
      setEditingBus(null);
      showToast(`Bus ${editFormData.busNumber} details updated successfully.`);
    } else {
      setEditErrors({ general: result.error || 'Failed to update bus.' });
    }
  };

  // Open Reset PIN Modal
  const handleOpenResetPinModal = (bus: BusType) => {
    setPinResetBus(bus);
    setNewPin(Math.floor(1000 + Math.random() * 9000).toString());
    setPinError(null);
    setApplyPinToAllBuses(true);
  };

  // Submit Reset PIN
  const handleSubmitResetPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinResetBus) return;

    const clean = newPin.trim();
    if (!clean || !/^\d{4}$/.test(clean)) {
      setPinError('Access PIN must be exactly 4 numeric digits.');
      return;
    }

    if (applyPinToAllBuses) {
      const schId = pinResetBus.schoolId || selectedSchoolForPin || schools[0]?.id;
      const res = updateDailyDriverPin(schId, clean);
      if (res.success) {
        setPinResetBus(null);
        showToast(`Universal Daily PIN for all buses updated to "${clean}". All drivers now share this PIN.`);
      } else {
        setPinError(res.error || 'Failed to update PIN.');
      }
    } else {
      const result = changeBusAccessPin(pinResetBus.id, clean);
      if (result.success) {
        setPinResetBus(null);
        showToast(`4-digit PIN for Bus ${pinResetBus.busNumber} has been updated to "${clean}".`);
      } else {
        setPinError(result.error || 'Failed to update PIN.');
      }
    }
  };

  // Daily PIN quick copy
  const handleCopyDailyPin = (pinToCopy: string) => {
    try {
      navigator.clipboard.writeText(pinToCopy);
      setIsDailyPinCopied(true);
      showToast(`Daily PIN "${pinToCopy}" copied to clipboard!`);
      setTimeout(() => setIsDailyPinCopied(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  // Quick 1-click randomize daily PIN for all buses
  const handleRandomizeDailyPinQuick = () => {
    const generated = Math.floor(1000 + Math.random() * 9000).toString();
    const activeSch = schools.find(s => s.id === (filterSchool !== 'all' ? filterSchool : selectedSchoolForPin)) || schools[0];
    const res = updateDailyDriverPin(activeSch.id, generated);
    if (res.success) {
      showToast(`✨ Generated and set Today's PIN "${generated}" for all drivers in ${activeSch.name}!`);
    } else {
      showToast(`Failed to update daily PIN: ${res.error}`);
    }
  };

  // Submit custom change daily PIN
  const handleSubmitChangeDailyPin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = dailyPinInput.trim();
    if (!/^\d{4}$/.test(clean)) {
      setDailyPinError('Daily PIN must be exactly 4 numeric digits.');
      return;
    }

    const res = updateDailyDriverPin(selectedSchoolForPin, clean);
    if (res.success) {
      setShowDailyPinModal(false);
      setDailyPinError(null);
      showToast(`Universal Daily PIN updated to "${clean}" for all buses! All drivers will use this PIN today.`);
    } else {
      setDailyPinError(res.error || 'Failed to update daily PIN.');
    }
  };

  // Toggle Access Status (Activate / Deactivate)
  const handleToggleAccess = (bus: BusType) => {
    const res = toggleBusAccessStatus(bus.id);
    if (res.success) {
      const stateLabel = res.newStatus === 'active' ? 'Activated' : 'Deactivated';
      showToast(`Driver access for Bus ${bus.busNumber} is now ${stateLabel}.`);
    }
  };

  // Stats calculation
  const totalBuses = buses.length;
  const activeBuses = buses.filter(b => b.accessStatus !== 'inactive').length;
  const busesWithConductor = buses.filter(b => !!b.conductorName).length;
  const deactivatedBuses = buses.filter(b => b.accessStatus === 'inactive').length;

  const currentSchoolForDailyPin = schools.find(s => s.id === (filterSchool !== 'all' ? filterSchool : selectedSchoolForPin)) || schools[0];
  const activeDailyPin = currentSchoolForDailyPin?.dailyDriverPin || '1234';
  const schoolBusesCount = buses.filter(b => b.schoolId === currentSchoolForDailyPin.id || b.schoolName?.toLowerCase() === currentSchoolForDailyPin.name.toLowerCase()).length;

  return (
    <div id="buses-driver-management-view" className="space-y-6 pb-12">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
              <BusIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading font-extrabold text-2xl text-slate-900">
                Buses / Driver Management
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                School Admin workspace to create buses, assign drivers & conductors, manage 4-digit PINs, and control access
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            id="btn-admin-view-all-pins"
            onClick={() => setShowCredentialsModal(true)}
            className="px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-200/80 text-slate-800 font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-amber-600" />
            <span>Sample Passwords & PINs</span>
          </button>

          <button
            type="button"
            id="btn-add-bus-driver"
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Bus & Driver</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PROMINENT DAILY DRIVER PIN MANAGEMENT (Universal for All Buses) */}
      {/* ========================================================================= */}
      <div 
        id="card-daily-driver-pin-management"
        className="bg-linear-to-r from-amber-500/10 via-amber-500/5 to-blue-500/10 rounded-3xl p-5 sm:p-6 border border-amber-300/70 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
      >
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Universal Daily Driver PIN</span>
            </span>
            <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1 bg-white/80 px-2.5 py-0.5 rounded-full border border-slate-200">
              <Building2 className="w-3.5 h-3.5 text-blue-600" />
              <span>{currentSchoolForDailyPin.name}</span>
            </span>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-200 px-2 py-0.5 rounded-full">
              Same PIN for all {schoolBusesCount} buses
            </span>
          </div>

          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>Universal Driver Access PIN</span>
              <span className="text-xs font-semibold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md border border-amber-200">
                School Admin Daily Control
              </span>
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed font-medium mt-1">
              All bus drivers use the <strong>same 4-digit PIN</strong> for their shift. You can change this daily or anytime at your wish for school fleet security. Every bus synchronizes instantly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-0.5">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>Last updated: <strong className="text-slate-800 font-bold">{currentSchoolForDailyPin.dailyDriverPinUpdatedAt || 'Today, 07:00 AM'}</strong></span>
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500">
              Drivers select school & bus number, then enter this PIN
            </span>
          </div>
        </div>

        {/* PIN Display & Action Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
          
          {/* PIN Digits Display Box */}
          <div className="bg-white px-4 py-3 rounded-2xl border-2 border-amber-300 shadow-sm flex items-center justify-between sm:justify-start gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-amber-600 block tracking-wider">
                Today's Driver PIN
              </span>
              <span className="font-mono font-black text-2xl sm:text-3xl text-slate-900 tracking-widest">
                {isDailyPinRevealed ? activeDailyPin : '••••'}
              </span>
            </div>

            <div className="flex items-center sm:flex-col gap-1 pl-3 border-l border-slate-200">
              <button
                type="button"
                id="btn-toggle-daily-pin-reveal"
                onClick={() => setIsDailyPinRevealed(!isDailyPinRevealed)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                title={isDailyPinRevealed ? "Hide PIN" : "Show PIN"}
              >
                {isDailyPinRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-blue-600" />}
              </button>
              <button
                type="button"
                id="btn-copy-daily-pin"
                onClick={() => handleCopyDailyPin(activeDailyPin)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                title="Copy Daily PIN to Clipboard"
              >
                {isDailyPinCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
            <button
              type="button"
              id="btn-change-daily-pin-modal"
              onClick={() => {
                setSelectedSchoolForPin(currentSchoolForDailyPin.id);
                setDailyPinInput(activeDailyPin);
                setDailyPinError(null);
                setShowDailyPinModal(true);
              }}
              className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Change Daily PIN</span>
            </button>

            <button
              type="button"
              id="btn-randomize-daily-pin-quick"
              onClick={handleRandomizeDailyPinQuick}
              className="px-3.5 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
              title="Generate new 4-digit code and immediately apply to all buses"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>1-Click New PIN</span>
            </button>
          </div>

        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">Total Fleet Buses</span>
          <p className="text-2xl font-black text-slate-900">{totalBuses}</p>
          <span className="text-[10px] text-slate-500 font-medium">All registered vehicles</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[11px] font-extrabold uppercase text-emerald-600 tracking-wider">Active Driver Access</span>
          <p className="text-2xl font-black text-emerald-600">{activeBuses}</p>
          <span className="text-[10px] text-emerald-700/80 font-medium">PIN login enabled</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[11px] font-extrabold uppercase text-blue-600 tracking-wider">Conductors Assigned</span>
          <p className="text-2xl font-black text-blue-600">{busesWithConductor}</p>
          <span className="text-[10px] text-slate-500 font-medium">Optional staff onboard</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[11px] font-extrabold uppercase text-rose-600 tracking-wider">Deactivated Access</span>
          <p className="text-2xl font-black text-rose-600">{deactivatedBuses}</p>
          <span className="text-[10px] text-rose-700/80 font-medium">Portal login locked</span>
        </div>
      </div>

      {/* Search & School Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            id="search-buses-drivers"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bus #, driver, conductor, phone..."
            className="w-full pl-9 pr-4 py-2 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-800 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 whitespace-nowrap">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span>School:</span>
          </div>
          <select
            id="select-filter-school"
            value={filterSchool}
            onChange={(e) => setFilterSchool(e.target.value)}
            className="px-3 py-2 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 transition-all cursor-pointer w-full sm:w-auto"
          >
            <option value="all">All Schools & Campuses</option>
            {schools.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Buses & Drivers Table / Cards */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-heading font-extrabold text-base text-slate-900">
              Active Bus & Driver Roster
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-extrabold text-xs">
              {filteredBuses.length}
            </span>
          </div>
          <div className="text-[11px] font-medium text-slate-400 hidden sm:block">
            Drivers log in using Bus Number + 4-Digit PIN
          </div>
        </div>

        {filteredBuses.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <BusIcon className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No buses or drivers match your search</p>
            <p className="text-xs text-slate-400">Try adjusting your search query or school filter</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/75 text-[11px] uppercase tracking-wider font-extrabold text-slate-400 border-b border-slate-200/80">
                <tr>
                  <th className="px-5 py-3.5">Bus & Plate</th>
                  <th className="px-5 py-3.5">Assigned Driver</th>
                  <th className="px-5 py-3.5">Conductor (Optional)</th>
                  <th className="px-5 py-3.5">4-Digit PIN</th>
                  <th className="px-5 py-3.5">Access Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredBuses.map(bus => {
                  const isDeactivated = bus.accessStatus === 'inactive';
                  const isPinRevealed = revealedPins[bus.id] || false;
                  const displayPin = bus.accessPin || '1234';

                  return (
                    <tr key={bus.id} className="hover:bg-slate-50/70 transition-colors">
                      
                      {/* Bus Number & Details */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-2xl flex items-center justify-center font-black text-xs ${
                            isDeactivated 
                              ? 'bg-slate-100 text-slate-400' 
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            <BusIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-900 text-sm block">
                              {bus.busNumber}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {bus.plateNumber || 'No Plate'} • {bus.capacity || 40} seats
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Driver Details */}
                      <td className="px-5 py-4">
                        <div>
                          <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                            {bus.driverName || 'Unassigned'}
                          </span>
                          <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {bus.driverContact || bus.driverPhone || 'No contact'}
                          </span>
                        </div>
                      </td>

                      {/* Conductor Details (Optional) */}
                      <td className="px-5 py-4">
                        {bus.conductorName ? (
                          <div>
                            <span className="font-bold text-slate-700 text-xs">
                              {bus.conductorName}
                            </span>
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              {bus.conductorContact || bus.conductorPhone || 'No contact'}
                            </span>
                          </div>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-400 text-[10px] font-bold">
                            No Conductor
                          </span>
                        )}
                      </td>

                      {/* 4-Digit Driver Access PIN */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-sm tracking-widest bg-slate-100 px-2 py-1 rounded-lg text-slate-800 min-w-[50px] text-center border border-slate-200">
                            {isPinRevealed ? displayPin : '••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() => togglePinReveal(bus.id)}
                            className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
                            title={isPinRevealed ? "Hide PIN" : "Show PIN"}
                          >
                            {isPinRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <span className="text-[9px] font-bold text-amber-600 bg-amber-50 border border-amber-200/60 px-1.5 py-0.5 rounded-md inline-block mt-1">
                          Universal PIN
                        </span>
                      </td>

                      {/* Access Status (Active / Deactivated) */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleAccess(bus)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-all cursor-pointer ${
                            isDeactivated
                              ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          }`}
                          title="Click to toggle access state"
                        >
                          <span className={`w-2 h-2 rounded-full ${isDeactivated ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                          <span>{isDeactivated ? 'Deactivated' : 'Active'}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            id={`btn-edit-bus-${bus.id}`}
                            onClick={() => handleOpenEditModal(bus)}
                            className="p-1.5 rounded-xl hover:bg-amber-50 hover:text-amber-800 border border-transparent hover:border-amber-200 text-slate-500 transition-all font-bold text-xs flex items-center gap-1"
                            title="Edit Bus, Driver & Conductor Details"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span className="hidden md:inline">Edit</span>
                          </button>

                          <button
                            type="button"
                            id={`btn-reset-pin-${bus.id}`}
                            onClick={() => handleOpenResetPinModal(bus)}
                            className="p-1.5 rounded-xl hover:bg-blue-50 hover:text-blue-700 border border-transparent hover:border-blue-200 text-slate-500 transition-all font-bold text-xs flex items-center gap-1"
                            title="Change or Reset 4-Digit Access PIN"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                            <span className="hidden md:inline">PIN</span>
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL: ADD BUS & DRIVER */}
      {/* ========================================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 my-8">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-slate-900">Add New Bus & Driver</h3>
                  <p className="text-[11px] text-slate-500">Assign vehicle, driver, conductor, and set 4-digit PIN</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formErrors.general && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formErrors.general}</span>
              </div>
            )}

            <form onSubmit={handleSubmitAdd} className="space-y-4">
              
              {/* School Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>School / Organization *</span>
                </label>
                <select
                  value={formData.schoolId}
                  onChange={(e) => setFormData({ ...formData, schoolId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                >
                  {schools.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Bus Details */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <BusIcon className="w-3.5 h-3.5 text-amber-600" />
                    <span>Bus Number *</span>
                  </label>
                  <input
                    type="text"
                    value={formData.busNumber}
                    onChange={(e) => setFormData({ ...formData, busNumber: e.target.value })}
                    placeholder="e.g. Bus 12 or AP-12"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                  {formErrors.busNumber && <p className="text-[11px] text-rose-600 font-bold">{formErrors.busNumber}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">License Plate (Optional)</label>
                  <input
                    type="text"
                    value={formData.plateNumber}
                    onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value })}
                    placeholder="KA-01-EQ-4092"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Driver Details (Required) */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <span className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Driver Information (Required)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Driver Name *</label>
                    <input
                      type="text"
                      value={formData.driverName}
                      onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                    {formErrors.driverName && <p className="text-[11px] text-rose-600 font-bold">{formErrors.driverName}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Driver Contact Number *</label>
                    <input
                      type="text"
                      value={formData.driverContact}
                      onChange={(e) => setFormData({ ...formData, driverContact: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                    {formErrors.driverContact && <p className="text-[11px] text-rose-600 font-bold">{formErrors.driverContact}</p>}
                  </div>
                </div>
              </div>

              {/* Conductor Details (Optional) */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    Conductor Information (Optional)
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Leave blank if no conductor</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Conductor Name</label>
                    <input
                      type="text"
                      value={formData.conductorName}
                      onChange={(e) => setFormData({ ...formData, conductorName: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Conductor Contact</label>
                    <input
                      type="text"
                      value={formData.conductorContact}
                      onChange={(e) => setFormData({ ...formData, conductorContact: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* 4-Digit Driver Access PIN (Required) */}
              <div className="space-y-1.5 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-700" />
                    <span>4-Digit Driver Access PIN *</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, accessPin: Math.floor(1000 + Math.random() * 9000).toString() })}
                    className="text-[11px] font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Auto Generate</span>
                  </button>
                </div>

                <input
                  type="text"
                  maxLength={4}
                  value={formData.accessPin}
                  onChange={(e) => setFormData({ ...formData, accessPin: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  placeholder="e.g. 1234"
                  className="w-full px-4 py-2.5 rounded-xl border border-amber-300 font-mono font-black text-center text-lg tracking-widest bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
                <p className="text-[11px] text-amber-800 font-medium text-center">
                  This 4-digit PIN is entered by the driver on the portal to start their trip
                </p>
                {formErrors.accessPin && <p className="text-[11px] text-rose-600 font-bold text-center">{formErrors.accessPin}</p>}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                >
                  Save Bus & Driver
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: EDIT BUS, DRIVER & CONDUCTOR DETAILS */}
      {/* ========================================================================= */}
      {editingBus && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 my-8">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-slate-900">
                    Edit Bus & Driver Details
                  </h3>
                  <p className="text-[11px] text-slate-500">Updating vehicle and crew info for {editingBus.busNumber}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingBus(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editErrors.general && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{editErrors.general}</span>
              </div>
            )}

            <form onSubmit={handleSubmitEdit} className="space-y-4">
              
              {/* Bus Details */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Bus Number *</label>
                  <input
                    type="text"
                    value={editFormData.busNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, busNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                  {editErrors.busNumber && <p className="text-[11px] text-rose-600 font-bold">{editErrors.busNumber}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">License Plate</label>
                  <input
                    type="text"
                    value={editFormData.plateNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, plateNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Driver Details */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <span className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Driver Information
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Driver Name *</label>
                    <input
                      type="text"
                      value={editFormData.driverName}
                      onChange={(e) => setEditFormData({ ...editFormData, driverName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                    {editErrors.driverName && <p className="text-[11px] text-rose-600 font-bold">{editErrors.driverName}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Driver Contact *</label>
                    <input
                      type="text"
                      value={editFormData.driverContact}
                      onChange={(e) => setEditFormData({ ...editFormData, driverContact: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                    {editErrors.driverContact && <p className="text-[11px] text-rose-600 font-bold">{editErrors.driverContact}</p>}
                  </div>
                </div>
              </div>

              {/* Conductor Details */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    Conductor Information (Optional)
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Leave blank if unassigned</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Conductor Name</label>
                    <input
                      type="text"
                      value={editFormData.conductorName}
                      onChange={(e) => setEditFormData({ ...editFormData, conductorName: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Conductor Contact</label>
                    <input
                      type="text"
                      value={editFormData.conductorContact}
                      onChange={(e) => setEditFormData({ ...editFormData, conductorContact: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Additional specs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Seating Capacity</label>
                  <input
                    type="number"
                    min={10}
                    max={80}
                    value={editFormData.capacity}
                    onChange={(e) => setEditFormData({ ...editFormData, capacity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Bus Model</label>
                  <input
                    type="text"
                    value={editFormData.model}
                    onChange={(e) => setEditFormData({ ...editFormData, model: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBus(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: RESET 4-DIGIT PIN */}
      {/* ========================================================================= */}
      {pinResetBus && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-5">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base text-slate-900">
                    Reset 4-Digit Access PIN
                  </h3>
                  <p className="text-[11px] text-slate-500">{pinResetBus.busNumber} • {pinResetBus.driverName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPinResetBus(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {pinError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pinError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitResetPin} className="space-y-4">
              
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    New 4-Digit PIN
                  </label>
                  <button
                    type="button"
                    onClick={() => setNewPin(Math.floor(1000 + Math.random() * 9000).toString())}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Randomize</span>
                  </button>
                </div>

                <input
                  type="text"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 font-mono font-black text-center text-2xl tracking-widest bg-slate-50 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                />
                <p className="text-[11px] text-slate-400 text-center font-medium">
                  Enter 4 numeric digits
                </p>
              </div>

              {/* Option to apply to all buses */}
              <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-50/80 border border-amber-200/90 cursor-pointer">
                <input
                  type="checkbox"
                  checked={applyPinToAllBuses}
                  onChange={(e) => setApplyPinToAllBuses(e.target.checked)}
                  className="mt-0.5 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                />
                <span className="text-xs text-amber-950 font-bold leading-tight">
                  Apply as Universal Daily PIN to ALL fleet buses
                  <span className="block text-[11px] text-amber-800/80 font-normal mt-0.5">
                    All bus drivers in {pinResetBus.schoolName || 'this school'} will share this same PIN for today.
                  </span>
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPinResetBus(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer"
                >
                  Update PIN
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CHANGE UNIVERSAL DAILY DRIVER PIN */}
      {/* ========================================================================= */}
      {showDailyPinModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base sm:text-lg text-slate-900">
                    Set Daily Universal Driver PIN
                  </h3>
                  <p className="text-[11px] text-slate-500">Same PIN for all fleet bus drivers</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDailyPinModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {dailyPinError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{dailyPinError}</span>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200/80 text-xs text-blue-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <Info className="w-4 h-4 text-blue-600 shrink-0" />
                School Admin Daily Fleet Security
              </p>
              <p className="text-[11px] text-blue-800 leading-relaxed font-medium">
                Changing this PIN will automatically update <strong>all fleet buses</strong> for this school. Every bus driver will use this PIN to log in today.
              </p>
            </div>

            <form onSubmit={handleSubmitChangeDailyPin} className="space-y-4">
              
              {/* School Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Target School</span>
                </label>
                <select
                  value={selectedSchoolForPin}
                  onChange={(e) => {
                    const newSchId = e.target.value;
                    setSelectedSchoolForPin(newSchId);
                    const found = schools.find(s => s.id === newSchId);
                    setDailyPinInput(found?.dailyDriverPin || '1234');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                >
                  {schools.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.city})</option>
                  ))}
                </select>
              </div>

              {/* 4-Digit Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    4-Digit Daily PIN
                  </label>
                  <button
                    type="button"
                    onClick={() => setDailyPinInput(Math.floor(1000 + Math.random() * 9000).toString())}
                    className="text-[11px] font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Generate Random PIN</span>
                  </button>
                </div>

                <input
                  type="text"
                  maxLength={4}
                  value={dailyPinInput}
                  onChange={(e) => setDailyPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="1234"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 font-mono font-black text-center text-3xl tracking-widest bg-slate-50 text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
                <p className="text-[11px] text-slate-400 text-center font-medium">
                  Share this 4-digit code with all school drivers for today
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDailyPinModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                >
                  Save & Apply to All Buses
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Demo Credentials & PINs Modal */}
      <DemoCredentialsModal
        isOpen={showCredentialsModal}
        onClose={() => setShowCredentialsModal(false)}
      />

    </div>
  );
};

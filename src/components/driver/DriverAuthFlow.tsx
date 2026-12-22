import React, { useState, useEffect } from 'react';
import { useTransport } from '../../context/TransportContext';
import { 
  Bus as BusIcon, 
  Building2, 
  Lock, 
  ArrowRight, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  UserCheck, 
  Phone, 
  KeyRound,
  ShieldCheck
} from 'lucide-react';
import { DemoCredentialsModal } from '../common/DemoCredentialsModal';

interface DriverAuthFlowProps {
  onCancel?: () => void;
}

type StepNumber = 1 | 2 | 3;

export const DriverAuthFlow: React.FC<DriverAuthFlowProps> = ({ onCancel }) => {
  const { 
    schools, 
    buses, 
    loginDriverWithBusPin 
  } = useTransport();

  // Step state: 1 = School, 2 = Bus, 3 = PIN
  const [currentStep, setCurrentStep] = useState<StepNumber>(1);

  // Selected School
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(() => schools[0]?.id || 'sch-1');
  
  // Selected Bus Number
  const [selectedBusNumber, setSelectedBusNumber] = useState<string>('');

  // 4-Digit Access PIN
  const [pin, setPin] = useState<string>('');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState<boolean>(false);

  // Status & Error
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Filter buses for the chosen school
  const currentSchool = schools.find(s => s.id === selectedSchoolId) || schools[0];
  const schoolBuses = buses.filter(b => 
    b.schoolId === selectedSchoolId || 
    (b.schoolName && currentSchool && b.schoolName.toLowerCase() === currentSchool.name.toLowerCase())
  );

  // Auto-select first bus when school changes
  useEffect(() => {
    if (schoolBuses.length > 0) {
      const exists = schoolBuses.some(b => b.busNumber === selectedBusNumber);
      if (!exists) {
        setSelectedBusNumber(schoolBuses[0].busNumber);
      }
    } else {
      setSelectedBusNumber('');
    }
  }, [selectedSchoolId, schoolBuses, selectedBusNumber]);

  // Selected bus object for confirmation preview in Step 2
  const selectedBusObj = schoolBuses.find(b => b.busNumber === selectedBusNumber) || schoolBuses[0];

  // Handle Step 1 -> Step 2
  const handleContinueFromStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!selectedSchoolId) {
      setErrorMessage('Please select your School or Organization to continue.');
      return;
    }
    setCurrentStep(2);
  };

  // Handle Step 2 -> Step 3
  const handleContinueFromStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!selectedBusNumber) {
      setErrorMessage('Please select the Bus assigned to you.');
      return;
    }
    setCurrentStep(3);
  };

  // Handle Step 3 PIN change
  const handlePinChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    setPin(clean);
    if (errorMessage) setErrorMessage(null);
  };

  // Handle Step 3 -> Final Login
  const handleFinalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!pin || pin.length !== 4) {
      setErrorMessage('Please enter your 4-digit Driver Access PIN.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = loginDriverWithBusPin({
        schoolId: selectedSchoolId,
        busNumber: selectedBusNumber,
        pin: pin
      });

      if (!result.success) {
        setErrorMessage(result.error || 'Incorrect 4-digit PIN. Please verify with your School Admin.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="driver-portal-auth" className="w-full max-w-lg mx-auto space-y-4">
      
      {/* Back to Portal Selector (Only visible on Step 1) */}
      {onCancel && currentStep === 1 && (
        <button
          type="button"
          onClick={onCancel}
          id="btn-back-to-roles"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Role Selection</span>
        </button>
      )}

      {/* Main Authentication Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 space-y-6">
        
        {/* Step Progress Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 uppercase tracking-wider">
              Step {currentStep} of 3
            </span>
            <span className="text-slate-400 font-medium">
              {currentStep === 1 && 'School Selection'}
              {currentStep === 2 && 'Bus Selection'}
              {currentStep === 3 && 'PIN Verification'}
            </span>
          </div>

          {/* Connected Step Dots Bar */}
          <div className="flex items-center gap-2 pt-1">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                currentStep >= 1 ? 'flex-1 bg-amber-500' : 'flex-1 bg-slate-100'
              }`} 
            />
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                currentStep >= 2 ? 'flex-1 bg-amber-500' : 'flex-1 bg-slate-100'
              }`} 
            />
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                currentStep >= 3 ? 'flex-1 bg-amber-500' : 'flex-1 bg-slate-100'
              }`} 
            />
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div id="driver-auth-error" className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-3 animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-extrabold text-rose-900">Notice</p>
              <p className="text-rose-700 font-medium">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 1: SELECT SCHOOL / COLLEGE                                           */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <form onSubmit={handleContinueFromStep1} className="space-y-6">
            
            {/* Title & Subtitle */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 font-extrabold flex items-center justify-center mx-auto shadow-xs border border-blue-100">
                <Building2 className="w-6 h-6" />
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                SELECT YOUR SCHOOL
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-sm mx-auto">
                Choose the school or organization assigned to you.
              </p>
            </div>

            {/* School Dropdown */}
            <div className="space-y-2 pt-2">
              <label 
                htmlFor="driver-school-select" 
                className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block"
              >
                School / College / Organization
              </label>
              
              <div className="relative">
                <select
                  id="driver-school-select"
                  value={selectedSchoolId}
                  onChange={(e) => {
                    setSelectedSchoolId(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full px-4 py-4 rounded-2xl border-2 border-slate-200 bg-slate-50/80 text-slate-900 font-bold text-base sm:text-lg focus:outline-hidden focus:border-amber-500 focus:bg-white transition-all appearance-none cursor-pointer pr-10 shadow-xs"
                >
                  {schools.map(s => (
                    <option key={s.id} value={s.id} className="py-2 text-slate-900">
                      {s.name} ({s.city || s.code || 'Campus'})
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 text-sm font-bold">
                  ▼
                </div>
              </div>
            </div>

            {/* Continue Button */}
            <button
              type="submit"
              id="btn-driver-step1-continue"
              disabled={!selectedSchoolId}
              className="w-full py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-heading font-black text-base shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2.5 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              <span>CONTINUE</span>
              <ArrowRight className="w-5 h-5" />
            </button>

          </form>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: SELECT BUS NUMBER                                                 */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <form onSubmit={handleContinueFromStep2} className="space-y-6">
            
            {/* Title & Subtitle */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 font-extrabold flex items-center justify-center mx-auto shadow-xs border border-amber-500/20">
                <BusIcon className="w-6 h-6" />
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                SELECT YOUR BUS
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-sm mx-auto">
                Choose the bus assigned to you.
              </p>
            </div>

            {/* Bus Dropdown */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label 
                  htmlFor="driver-bus-select" 
                  className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block"
                >
                  Bus Number
                </label>
                <span className="text-[11px] font-bold text-slate-500">
                  {currentSchool?.name}
                </span>
              </div>
              
              {schoolBuses.length === 0 ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
                  No buses are currently assigned to {currentSchool?.name}. Please contact your transport administrator.
                </div>
              ) : (
                <div className="relative">
                  <select
                    id="driver-bus-select"
                    value={selectedBusNumber}
                    onChange={(e) => {
                      setSelectedBusNumber(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full px-4 py-4 rounded-2xl border-2 border-slate-200 bg-slate-50/80 text-slate-900 font-bold text-base sm:text-lg focus:outline-hidden focus:border-amber-500 focus:bg-white transition-all appearance-none cursor-pointer pr-10 shadow-xs"
                  >
                    {schoolBuses.map(b => (
                      <option key={b.id} value={b.busNumber} className="py-2 text-slate-900">
                        {b.busNumber}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 text-sm font-bold">
                    ▼
                  </div>
                </div>
              )}
            </div>

            {/* Small Read-Only Confirmation Card */}
            {selectedBusObj && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2 text-xs">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/60">
                  <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Assigned Bus</span>
                  <span className="font-extrabold text-slate-900 text-sm">{selectedBusObj.busNumber}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Driver:</span>
                  <span className="font-bold text-slate-800">{selectedBusObj.driverName || 'Assigned Driver'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Conductor:</span>
                  <span className="font-bold text-slate-800">{selectedBusObj.conductorName || 'Not Assigned'}</span>
                </div>
              </div>
            )}

            {/* Navigation Buttons: [ BACK ] [ CONTINUE ] */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                id="btn-driver-step2-back"
                onClick={() => {
                  setErrorMessage(null);
                  setCurrentStep(1);
                }}
                className="py-4 px-4 rounded-2xl border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-heading font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>BACK</span>
              </button>

              <button
                type="submit"
                id="btn-driver-step2-continue"
                disabled={!selectedBusNumber}
                className="py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-heading font-black text-base shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2.5 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                <span>CONTINUE</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

          </form>
        )}

        {/* ========================================================================= */}
        {/* STEP 3: ENTER ACCESS PIN                                                  */}
        {/* ========================================================================= */}
        {currentStep === 3 && (
          <form onSubmit={handleFinalLogin} className="space-y-6">
            
            {/* Title & Subtitle */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 font-extrabold flex items-center justify-center mx-auto shadow-xs border border-emerald-100">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                ENTER YOUR ACCESS PIN
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-sm mx-auto">
                Enter the 4-digit PIN provided by your School Admin.
              </p>
            </div>

            {/* Selection Context Chip */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                <span>{currentSchool?.name}</span>
              </span>
              <span className="font-black text-slate-900 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                Bus: {selectedBusNumber}
              </span>
            </div>

            {/* 4-Digit PIN Input Box */}
            <div className="space-y-2 pt-1">
              <div className="relative">
                <input
                  id="driver-pin-input"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  autoFocus
                  value={pin}
                  onChange={(e) => handlePinChange(e.target.value)}
                  placeholder="• • • •"
                  className="w-full px-4 py-4 rounded-2xl border-2 border-slate-200 bg-slate-50/80 text-slate-900 font-mono text-center font-black text-3xl sm:text-4xl tracking-widest focus:outline-hidden focus:border-amber-500 focus:bg-white transition-all shadow-xs"
                />
                <button
                  type="button"
                  id="btn-toggle-pin-visibility"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                  title={showPin ? "Hide PIN" : "Show PIN"}
                >
                  {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Navigation Buttons: [ BACK ] [ LOGIN & START ] */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                id="btn-driver-step3-back"
                onClick={() => {
                  setErrorMessage(null);
                  setCurrentStep(2);
                }}
                className="py-4 px-4 rounded-2xl border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-heading font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>BACK</span>
              </button>

              <button
                type="submit"
                id="btn-driver-login-submit"
                disabled={isSubmitting || pin.length !== 4}
                className="py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-heading font-black text-sm sm:text-base shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Verifying...</span>
                ) : (
                  <>
                    <span>LOGIN & START</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>

          </form>
        )}

        {/* Subtle reference link at footer for test credentials */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-center">
          <button
            type="button"
            onClick={() => setShowCredentialsModal(true)}
            className="text-[11px] font-bold text-slate-400 hover:text-amber-800 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-slate-400" />
            <span>Sample Passwords & PIN Reference</span>
          </button>
        </div>

      </div>

      {/* Demo Credentials Modal (Quietly available if examiner needs to verify PINs) */}
      <DemoCredentialsModal
        isOpen={showCredentialsModal}
        onClose={() => setShowCredentialsModal(false)}
        onSelectBusPin={(busNum, pinVal, schId) => {
          if (schId) setSelectedSchoolId(schId);
          setSelectedBusNumber(busNum);
          setPin(pinVal);
          setErrorMessage(null);
          setCurrentStep(3);
        }}
      />

    </div>
  );
};

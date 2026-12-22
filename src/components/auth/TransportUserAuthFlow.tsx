import React, { useState, useRef, useEffect } from 'react';
import { useTransport } from '../../context/TransportContext';
import { 
  School, 
  Bus as BusIcon, 
  Lock, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  AlertCircle,
  ShieldCheck,
  Delete,
  KeyRound
} from 'lucide-react';
import { DemoCredentialsModal } from '../common/DemoCredentialsModal';

interface TransportUserAuthFlowProps {
  onCancel: () => void;
}

type SetupStep = 'school' | 'bus' | 'pin';

export const TransportUserAuthFlow: React.FC<TransportUserAuthFlowProps> = ({ onCancel }) => {
  const { schools, buses, authenticateTransportUser } = useTransport();

  const [currentStep, setCurrentStep] = useState<SetupStep>('school');
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('');
  const [selectedBusId, setSelectedBusId] = useState<string>('');
  const [pinDigits, setPinDigits] = useState<string[]>(['', '', '', '']);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState<boolean>(false);

  const inputRefs = [
    useRef<HTMLInputElement | null>(null),
    useRef<HTMLInputElement | null>(null),
    useRef<HTMLInputElement | null>(null),
    useRef<HTMLInputElement | null>(null),
  ];

  // Auto-select first school if available
  useEffect(() => {
    if (schools.length > 0 && !selectedSchoolId) {
      setSelectedSchoolId(schools[0].id);
    }
  }, [schools, selectedSchoolId]);

  // Buses belonging to the selected school
  const schoolBuses = buses.filter(b => {
    const school = schools.find(s => s.id === selectedSchoolId);
    if (!school) return true;
    // Match by schoolName or if general
    return b.schoolName.toLowerCase().includes(school.name.toLowerCase().split(' ')[0]) || true;
  });

  // Auto-select first bus when school changes
  useEffect(() => {
    if (schoolBuses.length > 0) {
      setSelectedBusId(schoolBuses[0].id);
    }
  }, [selectedSchoolId]);

  // Focus first PIN input when entering PIN step
  useEffect(() => {
    if (currentStep === 'pin') {
      setTimeout(() => {
        inputRefs[0].current?.focus();
      }, 150);
    }
  }, [currentStep]);

  // Handle PIN digit typing
  const handleDigitChange = (index: number, value: string) => {
    setErrorMessage(null);
    const lastChar = value.slice(-1);
    if (!/^\d*$/.test(lastChar)) return;

    const newDigits = [...pinDigits];
    newDigits[index] = lastChar;
    setPinDigits(newDigits);

    if (lastChar && index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleKeypadPress = (num: string) => {
    setErrorMessage(null);
    const firstEmptyIndex = pinDigits.findIndex(d => d === '');
    if (firstEmptyIndex !== -1) {
      const newDigits = [...pinDigits];
      newDigits[firstEmptyIndex] = num;
      setPinDigits(newDigits);
      if (firstEmptyIndex < 3) {
        inputRefs[firstEmptyIndex + 1].current?.focus();
      }
    }
  };

  const handleKeypadBackspace = () => {
    setErrorMessage(null);
    for (let i = 3; i >= 0; i--) {
      if (pinDigits[i] !== '') {
        const newDigits = [...pinDigits];
        newDigits[i] = '';
        setPinDigits(newDigits);
        inputRefs[i].current?.focus();
        break;
      }
    }
  };

  const handleKeypadClear = () => {
    setPinDigits(['', '', '', '']);
    setErrorMessage(null);
    inputRefs[0].current?.focus();
  };

  const fullPin = pinDigits.join('');

  // Handle Step Submissions
  const handleContinueFromSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchoolId) return;
    setErrorMessage(null);
    setCurrentStep('bus');
  };

  const handleContinueFromBus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBusId) return;
    setErrorMessage(null);
    setCurrentStep('pin');
  };

  const handleAuthenticate = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullPin.length < 4) {
      setErrorMessage('Please enter all 4 digits of your PIN.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    // Call authentication
    const result = authenticateTransportUser({
      schoolId: selectedSchoolId,
      busId: selectedBusId,
      pin: fullPin
    });

    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.error || 'Incorrect PIN. Please try again.');
      setPinDigits(['', '', '', '']);
      inputRefs[0].current?.focus();
    }
  };

  const selectedSchoolObj = schools.find(s => s.id === selectedSchoolId);
  const selectedBusObj = buses.find(b => b.id === selectedBusId);

  return (
    <div id="transport-user-auth-flow" className="w-full max-w-md mx-auto">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/60 space-y-6">
        
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <button
            type="button"
            onClick={() => {
              if (currentStep === 'pin') {
                setCurrentStep('bus');
                setErrorMessage(null);
              } else if (currentStep === 'bus') {
                setCurrentStep('school');
                setErrorMessage(null);
              } else {
                onCancel();
              }
            }}
            className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors p-1.5 -ml-1.5 rounded-lg hover:bg-slate-100"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${currentStep === 'school' ? 'bg-blue-600' : 'bg-slate-300'}`} />
            <span className={`w-2.5 h-2.5 rounded-full ${currentStep === 'bus' ? 'bg-blue-600' : 'bg-slate-300'}`} />
            <span className={`w-2.5 h-2.5 rounded-full ${currentStep === 'pin' ? 'bg-blue-600' : 'bg-slate-300'}`} />
          </div>

          <span className="text-[11px] font-extrabold text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-full">
            {currentStep === 'school' && 'Step 1 of 3'}
            {currentStep === 'bus' && 'Step 2 of 3'}
            {currentStep === 'pin' && 'Step 3 of 3'}
          </span>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <p>{errorMessage}</p>
          </div>
        )}

        {/* ================= STEP 1: SELECT SCHOOL ================= */}
        {currentStep === 'school' && (
          <form onSubmit={handleContinueFromSchool} className="space-y-6">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto mb-3">
                <School className="w-6 h-6" />
              </div>
              <h2 className="font-heading text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                SELECT YOUR SCHOOL
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Choose your enrolled school or organization
              </p>
            </div>

            <div className="space-y-2">
              <div className="relative">
                <select
                  id="school-selector"
                  value={selectedSchoolId}
                  onChange={(e) => {
                    setSelectedSchoolId(e.target.value);
                    setErrorMessage(null);
                  }}
                  className="w-full p-4 pr-10 rounded-2xl border border-slate-300 bg-slate-50 font-bold text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all cursor-pointer shadow-xs"
                >
                  <option value="" disabled>Select School ▼</option>
                  {schools.map((sch) => (
                    <option key={sch.id} value={sch.id}>
                      {sch.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={!selectedSchoolId}
              className={`w-full py-4 rounded-2xl text-white font-heading font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all ${
                selectedSchoolId
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30 hover:scale-[1.01] active:scale-98 cursor-pointer'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
              }`}
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* ================= STEP 2: SELECT BUS ================= */}
        {currentStep === 'bus' && (
          <form onSubmit={handleContinueFromBus} className="space-y-6">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto mb-3">
                <BusIcon className="w-6 h-6" />
              </div>
              <h2 className="font-heading text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                SELECT YOUR BUS
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {selectedSchoolObj?.name || 'Selected School'}
              </p>
            </div>

            <div className="space-y-2">
              <div className="relative">
                <select
                  id="bus-selector"
                  value={selectedBusId}
                  onChange={(e) => {
                    setSelectedBusId(e.target.value);
                    setErrorMessage(null);
                  }}
                  className="w-full p-4 pr-10 rounded-2xl border border-slate-300 bg-slate-50 font-bold text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all cursor-pointer shadow-xs"
                >
                  <option value="" disabled>Select Bus ▼</option>
                  {schoolBuses.map((bus) => (
                    <option key={bus.id} value={bus.id}>
                      {bus.busNumber.startsWith('Bus') ? bus.busNumber : `Bus ${bus.busNumber}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={!selectedBusId}
              className={`w-full py-4 rounded-2xl text-white font-heading font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all ${
                selectedBusId
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30 hover:scale-[1.01] active:scale-98 cursor-pointer'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
              }`}
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* ================= STEP 3: 4-DIGIT PIN ================= */}
        {currentStep === 'pin' && (
          <form onSubmit={handleAuthenticate} className="space-y-6">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto mb-3">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="font-heading text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                ENTER YOUR 4-DIGIT PIN
              </h2>
              <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-medium">
                <span>Default PIN: <strong className="text-blue-600 font-bold">0000</strong></span>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setPinDigits(['0', '0', '0', '0'])}
                  className="text-blue-600 hover:text-blue-800 font-bold underline cursor-pointer"
                >
                  Quick Auto-Fill
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setShowCredentialsModal(true)}
                  className="text-amber-700 hover:text-amber-900 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <KeyRound className="w-3 h-3 text-amber-600" />
                  <span>View Passwords</span>
                </button>
              </div>
            </div>

            {/* Selected Bus Badge */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
              <span className="text-xs font-bold text-slate-600">
                Authorizing access for: <strong className="text-blue-700 font-black">{selectedBusObj?.busNumber}</strong>
              </span>
            </div>

            {/* 4-Digit Masked Inputs */}
            <div className="flex justify-center items-center gap-3">
              {pinDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={el => { inputRefs[idx].current = el; }}
                  id={`pin-digit-${idx}`}
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className={`w-14 h-16 text-center text-2xl font-extrabold rounded-2xl border transition-all ${
                    digit
                      ? 'border-blue-600 bg-blue-50/50 text-blue-900 ring-2 ring-blue-600/30'
                      : 'border-slate-300 bg-slate-50 text-slate-900 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/30'
                  } outline-none shadow-xs`}
                />
              ))}
            </div>

            {/* On-Screen Numeric Keypad for fast touch/mouse input */}
            <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto pt-1">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    if (k === 'C') handleKeypadClear();
                    else if (k === '⌫') handleKeypadBackspace();
                    else handleKeypadPress(k);
                  }}
                  className={`h-11 rounded-xl text-sm font-extrabold transition-all active:scale-95 flex items-center justify-center ${
                    k === 'C'
                      ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      : k === '⌫'
                      ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      : 'bg-slate-50 border border-slate-200 text-slate-800 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Access Bus Button */}
            <button
              type="submit"
              disabled={fullPin.length < 4 || isSubmitting}
              className={`w-full py-4 rounded-2xl text-white font-heading font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all ${
                fullPin.length === 4 && !isSubmitting
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30 hover:scale-[1.01] active:scale-98 cursor-pointer'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span>{isSubmitting ? 'Verifying...' : 'Continue / Access Bus →'}</span>
            </button>
          </form>
        )}

      </div>

      {/* Demo Credentials Reference Modal */}
      <DemoCredentialsModal
        isOpen={showCredentialsModal}
        onClose={() => setShowCredentialsModal(false)}
      />
    </div>
  );
};

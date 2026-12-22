import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { 
  X, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  Building2, 
  Bus, 
  UserCheck, 
  CreditCard, 
  Palette, 
  Sparkles, 
  ShieldCheck, 
  Check, 
  Loader2,
  Server,
  Database,
  Lock,
  Globe
} from 'lucide-react';

interface NewSchoolOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewSchoolOnboardingModal: React.FC<NewSchoolOnboardingModalProps> = ({ isOpen, onClose }) => {
  const { addSchool } = useTransport();
  const [step, setStep] = useState(1);
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [provisionProgress, setProvisionProgress] = useState(0);
  const [provisionMessage, setProvisionMessage] = useState('');

  const [formData, setFormData] = useState({
    schoolName: '',
    board: 'CBSE',
    city: '',
    state: 'Karnataka',
    address: '',
    pincode: '',
    busesCount: 25,
    routesCount: 10,
    operationType: 'School-Managed',
    approxStudents: '',
    adminName: '',
    adminEmail: '',
    adminPhone: '',
    adminPassword: 'Password@123',
    plan: 'Enterprise',
    subdomain: '',
    themeColor: '#2563EB',
    nfcEnabled: true,
    sosAlertsEnabled: true,
    whatsappAlertsEnabled: true
  });

  if (!isOpen) return null;

  const handleNext = () => {
    if (step === 1 && !formData.schoolName) {
      alert('Please enter school name.');
      return;
    }
    if (step === 3 && (!formData.adminName || !formData.adminEmail)) {
      alert('Please fill in Admin Name and Email.');
      return;
    }
    if (step < 6) {
      setStep(step + 1);
    } else if (step === 6) {
      // Trigger Step 7 Auto-Provisioning Simulation
      setStep(7);
      runAutoProvisioning();
    }
  };

  const runAutoProvisioning = () => {
    setIsProvisioning(true);
    setProvisionProgress(10);
    setProvisionMessage('Creating isolated database schema & tenant namespace...');

    setTimeout(() => {
      setProvisionProgress(35);
      setProvisionMessage('Provisioning School Admin user & generating JWT access keys...');
    }, 1000);

    setTimeout(() => {
      setProvisionProgress(65);
      setProvisionMessage('Setting up Driver GPS Live Gateway & Push Notifications...');
    }, 2000);

    setTimeout(() => {
      setProvisionProgress(90);
      setProvisionMessage('Configuring Route templates & Driver app access...');
    }, 3000);

    setTimeout(() => {
      setProvisionProgress(100);
      setIsProvisioning(false);
      setProvisionMessage('Provisioning Complete! School District is Live.');

      // Add to context state
      addSchool({
        name: formData.schoolName,
        city: formData.city || 'Bengaluru',
        state: formData.state,
        busesCount: Number(formData.busesCount) || 20,
        studentsCount: Number(formData.approxStudents) || 1000,
        plan: formData.plan as any,
        status: 'active',
        mrrAmount: formData.plan === 'Enterprise' ? 480000 : formData.plan === 'Pro' ? 280000 : 120000,
        adminContact: formData.adminName,
        contactEmail: formData.adminEmail
      });

    }, 4000);
  };

  const handleResetAndClose = () => {
    setStep(1);
    setIsProvisioning(false);
    setProvisionProgress(0);
    onClose();
  };

  const stepsList = [
    { num: 1, title: 'School Info', icon: <Building2 className="w-4 h-4" /> },
    { num: 2, title: 'Transport', icon: <Bus className="w-4 h-4" /> },
    { num: 3, title: 'Admin User', icon: <UserCheck className="w-4 h-4" /> },
    { num: 4, title: 'SaaS Plan', icon: <CreditCard className="w-4 h-4" /> },
    { num: 5, title: 'Branding', icon: <Palette className="w-4 h-4" /> },
    { num: 6, title: 'Review', icon: <ShieldCheck className="w-4 h-4" /> },
    { num: 7, title: 'Finish', icon: <Sparkles className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-purple-900 via-slate-900 to-slate-900 text-white p-6 border-b border-purple-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300 font-bold">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-extrabold text-lg text-white">New School Automated Onboarding</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500 text-white">NO CODE</span>
              </div>
              <p className="text-xs text-purple-200 mt-0.5">Automated Tenant & Database Provisioning Wizard</p>
            </div>
          </div>

          <button 
            onClick={handleResetAndClose} 
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="bg-slate-50 border-b border-slate-200 p-4 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[600px] px-2">
            {stepsList.map((st) => {
              const isActive = step === st.num;
              const isPassed = step > st.num;

              return (
                <div key={st.num} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center transition-all ${
                    isPassed ? 'bg-emerald-500 text-white shadow-sm' :
                    isActive ? 'bg-purple-600 text-white shadow-md ring-4 ring-purple-100' :
                    'bg-slate-200 text-slate-600'
                  }`}>
                    {isPassed ? <Check className="w-4 h-4" /> : st.num}
                  </div>
                  <span className={`text-xs font-bold whitespace-nowrap ${isActive ? 'text-purple-900' : isPassed ? 'text-slate-800' : 'text-slate-400'}`}>
                    {st.title}
                  </span>
                  {st.num < 7 && <ChevronRight className="w-3.5 h-3.5 text-slate-300 mx-1" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Body Step Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          
          {step === 1 && (
            <div className="space-y-4">
              <h4 className="font-heading font-bold text-base text-slate-900">Step 1: School General Information</h4>
              <p className="text-xs text-slate-500">Provide official identity details for the new school district tenant.</p>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">School District Name *</label>
                  <input 
                    type="text"
                    placeholder="e.g. Inventure Academy Whitefield"
                    value={formData.schoolName}
                    onChange={e => {
                      const val = e.target.value;
                      setFormData({
                        ...formData, 
                        schoolName: val,
                        subdomain: val.toLowerCase().replace(/[^a-z0-0]/g, '')
                      });
                    }}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-purple-600 outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Educational Board</label>
                  <select 
                    value={formData.board}
                    onChange={e => setFormData({...formData, board: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900"
                  >
                    <option value="CBSE">CBSE Board</option>
                    <option value="ICSE">ICSE / ISC</option>
                    <option value="IB">International Baccalaureate (IB)</option>
                    <option value="State">State Education Board</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">City *</label>
                  <input 
                    type="text"
                    placeholder="e.g. Bengaluru"
                    value={formData.city}
                    onChange={e => setFormData({...formData, city: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">State *</label>
                  <input 
                    type="text"
                    placeholder="e.g. Karnataka"
                    value={formData.state}
                    onChange={e => setFormData({...formData, state: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pincode</label>
                  <input 
                    type="text"
                    placeholder="e.g. 560066"
                    value={formData.pincode}
                    onChange={e => setFormData({...formData, pincode: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Full Campus Address</label>
                  <textarea 
                    rows={2}
                    placeholder="Campus street, sector, landmark..."
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-medium text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-heading font-bold text-base text-slate-900">Step 2: Transport Setup</h4>
                <p className="text-xs text-slate-500">Tell us about your school's transportation operation.</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Number of Active Buses *</label>
                  <input 
                    type="number"
                    min="1"
                    placeholder="e.g. 25"
                    value={formData.busesCount}
                    onChange={e => setFormData({...formData, busesCount: Number(e.target.value)})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-purple-600 outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Number of Routes <span className="text-slate-400 font-normal">(Optional)</span></label>
                  <input 
                    type="number"
                    min="1"
                    placeholder="e.g. 10"
                    value={formData.routesCount}
                    onChange={e => setFormData({...formData, routesCount: Number(e.target.value)})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-purple-600 outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Transportation Operation Type</label>
                  <select 
                    value={formData.operationType}
                    onChange={e => setFormData({...formData, operationType: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-purple-600 outline-hidden"
                  >
                    <option value="School-Managed">School-Managed</option>
                    <option value="Third-Party Transport Provider">Third-Party Transport Provider</option>
                    <option value="Both">Both (Hybrid)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Approximate Students Using Transport <span className="text-slate-400 font-normal">(Optional)</span></label>
                  <input 
                    type="number"
                    placeholder="e.g. 1200"
                    value={formData.approxStudents}
                    onChange={e => setFormData({...formData, approxStudents: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-purple-600 outline-hidden"
                  />
                </div>
              </div>

              {/* Software-Only Architecture Highlight */}
              <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-3.5 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-purple-600 text-white shrink-0 mt-0.5">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="font-bold text-xs text-purple-950">Software-Only Live GPS Platform</h5>
                  <p className="text-[11px] text-purple-800/90 leading-relaxed mt-0.5">
                    Live bus tracking operates directly via the driver's smartphone or mobile device GPS when trips start. No vehicle telematics hardware, OBD trackers, or device installations required.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h4 className="font-heading font-bold text-base text-slate-900">Step 3: School Administrator Account</h4>
              <p className="text-xs text-slate-500">The primary admin credentials used to access the School Transport Dashboard.</p>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Principal / Transport Head Name *</label>
                  <input 
                    type="text"
                    placeholder="e.g. Dr. Ramesh Chander"
                    value={formData.adminName}
                    onChange={e => setFormData({...formData, adminName: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Official Work Email *</label>
                  <input 
                    type="email"
                    placeholder="e.g. principal@inventure.edu.in"
                    value={formData.adminEmail}
                    onChange={e => setFormData({...formData, adminEmail: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile Contact Number</label>
                  <input 
                    type="text"
                    placeholder="e.g. +91 98450 99887"
                    value={formData.adminPhone}
                    onChange={e => setFormData({...formData, adminPhone: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Temporary Login Password</label>
                  <input 
                    type="text"
                    value={formData.adminPassword}
                    onChange={e => setFormData({...formData, adminPassword: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-300 font-mono font-bold text-purple-700"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h4 className="font-heading font-bold text-base text-slate-900">Step 4: Select Subscription SaaS Tier</h4>
              <p className="text-xs text-slate-500">Choose the license model based on school size and feature requirements.</p>

              <div className="grid grid-cols-3 gap-4 text-xs">
                <div 
                  onClick={() => setFormData({...formData, plan: 'Enterprise'})}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    formData.plan === 'Enterprise' ? 'border-purple-600 bg-purple-50/60 shadow-md' : 'border-slate-200 bg-white'
                  }`}
                >
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-purple-600 text-white">RECOMMENDED</span>
                  <h5 className="font-extrabold text-base text-slate-900 my-1">Enterprise Tier</h5>
                  <p className="font-heading font-extrabold text-lg text-purple-700">₹4,80,000 <span className="text-xs font-normal text-slate-500">/year</span></p>
                  <ul className="mt-3 space-y-1.5 text-slate-600">
                    <li className="flex items-center gap-1.5">✓ Unlimited Fleet Buses</li>
                    <li className="flex items-center gap-1.5">✓ Smart NFC Attendance</li>
                    <li className="flex items-center gap-1.5">✓ 24/7 Dedicated Support</li>
                  </ul>
                </div>

                <div 
                  onClick={() => setFormData({...formData, plan: 'Pro'})}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    formData.plan === 'Pro' ? 'border-purple-600 bg-purple-50/60 shadow-md' : 'border-slate-200 bg-white'
                  }`}
                >
                  <h5 className="font-extrabold text-base text-slate-900 my-1">Pro Growth</h5>
                  <p className="font-heading font-extrabold text-lg text-blue-700">₹2,80,000 <span className="text-xs font-normal text-slate-500">/year</span></p>
                  <ul className="mt-3 space-y-1.5 text-slate-600">
                    <li className="flex items-center gap-1.5">✓ Up to 35 Fleet Buses</li>
                    <li className="flex items-center gap-1.5">✓ Live GPS Tracking</li>
                    <li className="flex items-center gap-1.5">✓ WhatsApp Notifications</li>
                  </ul>
                </div>

                <div 
                  onClick={() => setFormData({...formData, plan: 'Basic'})}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    formData.plan === 'Basic' ? 'border-purple-600 bg-purple-50/60 shadow-md' : 'border-slate-200 bg-white'
                  }`}
                >
                  <h5 className="font-extrabold text-base text-slate-900 my-1">Starter Tier</h5>
                  <p className="font-heading font-extrabold text-lg text-slate-900">₹1,20,000 <span className="text-xs font-normal text-slate-500">/year</span></p>
                  <ul className="mt-3 space-y-1.5 text-slate-600">
                    <li className="flex items-center gap-1.5">✓ Up to 15 Fleet Buses</li>
                    <li className="flex items-center gap-1.5">✓ Standard Map Views</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h4 className="font-heading font-bold text-base text-slate-900">Step 5: Tenant White-Label Branding</h4>
              <p className="text-xs text-slate-500">Customize the portal domain and color palette for parents and staff.</p>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Custom Subdomain Prefix</label>
                  <div className="flex items-center">
                    <input 
                      type="text"
                      placeholder="e.g. dpsbengaluru"
                      value={formData.subdomain}
                      onChange={e => setFormData({...formData, subdomain: e.target.value})}
                      className="p-3 rounded-l-xl border border-slate-300 font-bold text-purple-700 flex-1"
                    />
                    <span className="p-3 bg-slate-100 border border-l-0 border-slate-300 text-slate-600 font-mono font-bold rounded-r-xl">
                      .busbuddy.in
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Primary Theme Color</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={formData.themeColor}
                      onChange={e => setFormData({...formData, themeColor: e.target.value})}
                      className="w-10 h-10 rounded-xl cursor-pointer border border-slate-300"
                    />
                    <span className="font-mono font-bold text-slate-800">{formData.themeColor}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <h4 className="font-heading font-bold text-base text-slate-900">Step 6: Final Review Before Auto-Provisioning</h4>
              <p className="text-xs text-slate-500">Confirm details before launching automated tenant creation scripts.</p>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 font-medium block">School Name</span>
                    <span className="font-bold text-slate-900 text-sm">{formData.schoolName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block">Location</span>
                    <span className="font-bold text-slate-900 text-sm">{formData.city}, {formData.state}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block">Admin User</span>
                    <span className="font-bold text-slate-900">{formData.adminName} ({formData.adminEmail})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block">Plan & Pricing</span>
                    <span className="font-bold text-purple-700">{formData.plan} Tier</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block">Active Buses</span>
                    <span className="font-bold text-slate-900">{formData.busesCount} Buses ({formData.operationType})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block">Planned Routes</span>
                    <span className="font-bold text-slate-900">{formData.routesCount || '—'} Routes</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block">Subdomain URL</span>
                    <span className="font-mono font-bold text-blue-600">https://{formData.subdomain || 'school'}.busbuddy.in</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="py-8 text-center space-y-6">
              {isProvisioning ? (
                <div className="space-y-4">
                  <div className="relative w-20 h-20 mx-auto">
                    <Loader2 className="w-20 h-20 text-purple-600 animate-spin" />
                    <Server className="w-8 h-8 text-purple-900 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>

                  <div>
                    <h4 className="font-heading font-extrabold text-xl text-slate-900">Provisioning Tenant Infrastructure...</h4>
                    <p className="text-xs font-semibold text-purple-700 mt-1">{provisionMessage}</p>
                  </div>

                  <div className="w-full max-w-md mx-auto bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200">
                    <div 
                      className="bg-purple-600 h-full transition-all duration-500 rounded-full"
                      style={{ width: `${provisionProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto ring-8 ring-emerald-50">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>

                  <div>
                    <h4 className="font-heading font-extrabold text-2xl text-slate-900">School Onboarded Successfully!</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      <strong>{formData.schoolName}</strong> is now live on BusBuddy SaaS platform. Database records, API permissions, and admin accounts are created.
                    </p>
                  </div>

                  <div className="pt-4 flex justify-center gap-3">
                    <button 
                      onClick={handleResetAndClose}
                      className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-xs shadow-md hover:bg-slate-800 transition-all"
                    >
                      Return to Command Center
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        {step < 7 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <button
              disabled={step === 1}
              onClick={() => setStep(step - 1)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                step === 1 ? 'opacity-40 cursor-not-allowed text-slate-400' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20 flex items-center gap-1.5 transition-all"
            >
              <span>{step === 6 ? 'Start Auto-Provisioning' : 'Continue'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

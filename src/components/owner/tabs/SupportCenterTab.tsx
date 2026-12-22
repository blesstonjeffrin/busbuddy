import React from 'react';
import { useTransport } from '../../../context/TransportContext';
import { 
  Headphones, 
  MessageSquare, 
  UserCog, 
  Phone, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ExternalLink 
} from 'lucide-react';

export const SupportCenterTab: React.FC = () => {
  const { setCurrentRole, setSelectedSchoolId, schools } = useTransport();

  const tickets = [
    { id: 'TKT-9921', school: 'DPS Bangalore East', schoolId: 'sch-1', principal: 'Dr. Ananya Subramanian', issue: 'GPS hardware ping delay on Bus KA-05 (#103) after firmware update', priority: 'HIGH', status: 'OPEN', created: '14 mins ago' },
    { id: 'TKT-9922', school: 'Kendriya Vidyalaya Delhi', schoolId: 'sch-2', principal: 'Rajeshwar Rao', issue: 'Requesting NFC smart badge re-issuance template for 450 new students', priority: 'MEDIUM', status: 'IN_PROGRESS', created: '42 mins ago' },
    { id: 'TKT-9923', school: 'Modern School Vasant Vihar', schoolId: 'sch-3', principal: 'Meenakshi Sundaram', issue: 'Parent app login OTP delay on Jio network during peak morning hours', priority: 'HIGH', status: 'OPEN', created: '1 hour ago' },
  ];

  const handleImpersonateFromTicket = (schId: string) => {
    setSelectedSchoolId(schId);
    setCurrentRole('admin');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Headphones className="w-5 h-5 text-purple-600" />
            <h2 className="font-heading font-extrabold text-xl text-slate-900">National Tenant Support & SLA Command</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
              28 Open Tickets • 4 Min Avg Response Time
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Direct support triage with one-click school admin portal impersonation</p>
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {tickets.map((tkt) => (
          <div key={tkt.id} className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
                  {tkt.id}
                </span>
                <h3 className="font-bold text-sm text-slate-900">{tkt.school}</h3>
                <span className="text-xs text-slate-400">• {tkt.principal}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  tkt.priority === 'HIGH' ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}>
                  {tkt.priority} PRIORITY
                </span>
                <span className="text-xs text-slate-400 font-mono">{tkt.created}</span>
              </div>
            </div>

            <p className="text-xs text-slate-700 font-medium bg-slate-50 p-3 rounded-xl border border-slate-100">
              "{tkt.issue}"
            </p>

            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-slate-400">Assigned SLA: Tier 2 Senior Engineer</span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleImpersonateFromTicket(tkt.schoolId)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-2xs flex items-center gap-1"
                >
                  <UserCog className="w-3.5 h-3.5 text-amber-300" />
                  <span>Login As School Admin</span>
                </button>

                <button
                  onClick={() => alert(`Ticket ${tkt.id} marked RESOLVED.`)}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-2xs flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Resolved</span>
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};

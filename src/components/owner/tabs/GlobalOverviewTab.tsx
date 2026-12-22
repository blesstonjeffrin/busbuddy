import React from 'react';
import { useTransport } from '../../../context/TransportContext';
import { 
  Building2, 
  Users, 
  Bus, 
  Activity, 
  Radio, 
  Globe, 
  CreditCard, 
  ShieldAlert, 
  Headphones, 
  Database, 
  Server, 
  HardDrive, 
  AlertTriangle, 
  CheckCircle2, 
  PlusCircle, 
  Zap, 
  TrendingUp, 
  UserCheck, 
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';

interface GlobalOverviewTabProps {
  onOpenWizard: () => void;
  onOpenSchoolDetail: (schoolId: string) => void;
}

export const GlobalOverviewTab: React.FC<GlobalOverviewTabProps> = ({ onOpenWizard, onOpenSchoolDetail }) => {
  const { schools, auditLogs } = useTransport();

  const mrrGrowthData = [
    { month: 'Feb', mrr: 14.2 },
    { month: 'Mar', mrr: 15.1 },
    { month: 'Apr', mrr: 16.0 },
    { month: 'May', mrr: 16.8 },
    { month: 'Jun', mrr: 17.5 },
    { month: 'Jul', mrr: 18.0 },
    { month: 'Aug', mrr: 18.4 },
  ];

  const metroSummary = [
    { city: 'Bengaluru Metros', schools: 1240, buses: 8900, students: 310000, mrr: '₹3.2 Cr' },
    { city: 'Delhi NCR Region', schools: 2150, buses: 14200, students: 480000, mrr: '₹4.8 Cr' },
    { city: 'Mumbai Metropolitan', schools: 1890, buses: 11500, students: 390000, mrr: '₹3.9 Cr' },
    { city: 'Hyderabad Hub', schools: 1020, buses: 6800, students: 220000, mrr: '₹2.1 Cr' },
    { city: 'Chennai District', schools: 940, buses: 6100, students: 195000, mrr: '₹1.8 Cr' },
    { city: 'Kolkata Cluster', schools: 780, buses: 4900, students: 160000, mrr: '₹1.4 Cr' },
  ];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Hero Welcome & National Telematics Header */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 rounded-3xl p-6 text-white border border-purple-800/80 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Globe className="w-6 h-6 text-purple-400" />
              <h1 className="font-heading font-extrabold text-2xl text-white tracking-tight">Dominova Platform Command Center</h1>
              <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                10,480 TENANTS ACTIVE
              </span>
            </div>
            <p className="text-xs text-purple-200 mt-1">
              National School Transport Operating System • 2.1M Tracked Parents • 80,000+ Active Drivers
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <button
              onClick={onOpenWizard}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-600/30 flex items-center gap-1.5 transition-all"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>Add School (Auto-Provision)</span>
            </button>

            <button
              onClick={() => alert("Emergency Lockdown Broadcast sent to all 80,000 driver handsets across India.")}
              className="px-3.5 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold rounded-xl flex items-center gap-1.5 transition-all"
            >
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>National SOS Broadcast</span>
            </button>
          </div>
        </div>

        {/* Real-Time Socket Latency Ticker */}
        <div className="pt-3 border-t border-purple-900/80 flex items-center justify-between font-mono text-[11px] text-purple-200 overflow-x-auto gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>GPS Socket Cluster: 148,200 updates/sec</span>
          </div>
          <span className="shrink-0">•</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <Server className="w-3.5 h-3.5 text-blue-400" />
            <span>Cloud Run Autoscaled: 128 Container Replicas</span>
          </div>
          <span className="shrink-0">•</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <Database className="w-3.5 h-3.5 text-amber-400" />
            <span>PostgreSQL Read Replica Latency: 12ms</span>
          </div>
        </div>
      </div>

      {/* Complete KPI Cards Matrix */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Schools</span>
          <div className="flex items-baseline gap-1 my-0.5">
            <span className="font-heading font-extrabold text-2xl text-slate-900">10,480</span>
            <span className="text-[10px] text-emerald-600 font-bold">+12</span>
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">10,392 Online</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Parents</span>
          <div className="flex items-baseline gap-1 my-0.5">
            <span className="font-heading font-extrabold text-2xl text-purple-700">2.1M</span>
          </div>
          <span className="text-[10px] text-purple-600 font-bold">1.98M Active Daily</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Drivers</span>
          <div className="flex items-baseline gap-1 my-0.5">
            <span className="font-heading font-extrabold text-2xl text-amber-600">82,400</span>
          </div>
          <span className="text-[10px] text-amber-700 font-bold">98.4% Safety Rating</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Buses</span>
          <div className="flex items-baseline gap-1 my-0.5">
            <span className="font-heading font-extrabold text-2xl text-blue-600">61,200</span>
          </div>
          <span className="text-[10px] text-blue-700 font-bold">AIS-140 GPS Active</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Live Trips Right Now</span>
          <div className="flex items-baseline gap-1 my-0.5">
            <span className="font-heading font-extrabold text-2xl text-emerald-600">45,820</span>
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">122k Trips Today</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Monthly Revenue</span>
          <div className="flex items-baseline gap-1 my-0.5">
            <span className="font-heading font-extrabold text-2xl text-slate-900">₹18.4 Cr</span>
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">↑ +22% YoY MRR</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Pending Approvals</span>
          <div className="flex items-baseline gap-1 my-0.5">
            <span className="font-heading font-extrabold text-2xl text-rose-600">14</span>
          </div>
          <span className="text-[10px] text-slate-400 font-bold">28 Support Tickets</span>
        </div>

      </div>

      {/* System Health Status Banner */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 shadow-md grid grid-cols-2 md:grid-cols-5 gap-4 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-slate-400 font-semibold text-[10px] block">API Gateway</span>
            <span className="font-bold text-emerald-400">Operational 99.99%</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <span className="text-slate-400 font-semibold text-[10px] block">PostgreSQL Database</span>
            <span className="font-bold text-blue-400">12ms Latency (Primary)</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Server className="w-4 h-4" />
          </div>
          <div>
            <span className="text-slate-400 font-semibold text-[10px] block">Server Load</span>
            <span className="font-bold text-purple-300">18% CPU • 0.02% Errors</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <HardDrive className="w-4 h-4" />
          </div>
          <div>
            <span className="text-slate-400 font-semibold text-[10px] block">Storage Usage</span>
            <span className="font-bold text-amber-300">1.2 TB / 10 TB</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <span className="text-slate-400 font-semibold text-[10px] block">Live Critical Alerts</span>
            <span className="font-bold text-rose-400">2 Hardware Offlines</span>
          </div>
        </div>
      </div>

      {/* Main MRR Growth Chart + Metro Clusters Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* MRR Revenue Chart */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-heading font-bold text-base text-slate-900">National Platform MRR Trend (Cr ₹)</h3>
              <p className="text-xs text-slate-500">Monthly Recurring Revenue trajectory across 10,480 schools</p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              ₹18.4 Cr Monthly
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mrrGrowthData}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip />
                <Area type="monotone" dataKey="mrr" stroke="#7C3AED" fill="#F3E8FF" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Metro Clusters Overview Table */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-heading font-bold text-base text-slate-900">Major Metro Telematics Hubs</h3>
              <p className="text-xs text-slate-500">Live active fleet concentration by Indian metro region</p>
            </div>
            <span className="text-xs font-mono font-bold text-purple-600">6 REGIONS SHOWN</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-2.5">Metro Region</th>
                  <th className="p-2.5">Schools</th>
                  <th className="p-2.5">Active Buses</th>
                  <th className="p-2.5">Students</th>
                  <th className="p-2.5 text-right">Metro MRR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {metroSummary.map((m, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-2.5 font-bold text-slate-900">{m.city}</td>
                    <td className="p-2.5 font-semibold text-purple-700">{m.schools.toLocaleString()}</td>
                    <td className="p-2.5 font-semibold text-blue-600">{m.buses.toLocaleString()}</td>
                    <td className="p-2.5 text-slate-600">{m.students.toLocaleString()}</td>
                    <td className="p-2.5 font-bold text-emerald-700 text-right">{m.mrr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Subscribed School Tenants Quick Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-base text-slate-900">Sample Registered School Tenants</h3>
            <p className="text-xs text-slate-500">Click any school to open complete profile or impersonate School Admin</p>
          </div>
          <button
            onClick={onOpenWizard}
            className="px-3.5 py-1.5 bg-purple-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-purple-700 flex items-center gap-1"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Onboard New School</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">School District Name</th>
                <th className="p-4">Location</th>
                <th className="p-4">Buses Count</th>
                <th className="p-4">Enrolled Students</th>
                <th className="p-4">SaaS Tier Plan</th>
                <th className="p-4">Monthly MRR</th>
                <th className="p-4 text-right">Command Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {schools.map((sch) => (
                <tr key={sch.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-900 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p>{sch.name}</p>
                      <p className="text-[10px] text-slate-400 font-normal">{sch.adminContact}</p>
                    </div>
                  </td>
                  <td className="p-4 text-slate-600">{sch.city}, {sch.state}</td>
                  <td className="p-4 font-bold text-blue-600">{sch.busesCount} Vehicles</td>
                  <td className="p-4 text-slate-700">{sch.studentsCount} Students</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800">
                      {sch.plan}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-slate-900">₹{sch.mrrAmount.toLocaleString('en-IN')}/mo</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => onOpenSchoolDetail(sch.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-2xs"
                    >
                      Open Command Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

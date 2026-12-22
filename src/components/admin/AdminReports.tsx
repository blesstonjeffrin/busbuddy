import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, Download, Calendar, CheckCircle2 } from 'lucide-react';

export const AdminReports: React.FC = () => {
  const onTimeData = [
    { day: 'Mon', reliability: 98.2, delayedMin: 2 },
    { day: 'Tue', reliability: 99.1, delayedMin: 1 },
    { day: 'Wed', reliability: 97.8, delayedMin: 4 },
    { day: 'Thu', reliability: 98.8, delayedMin: 2 },
    { day: 'Fri', reliability: 98.4, delayedMin: 3 },
  ];

  const attendanceData = [
    { time: '07:15', boarded: 45 },
    { time: '07:30', boarded: 180 },
    { time: '07:45', boarded: 420 },
    { time: '08:00', boarded: 890 },
    { time: '08:15', boarded: 1420 },
  ];

  const fuelEfficiency = [
    { name: 'Optimal (8.5+ km/L)', value: 18, color: '#10B981' },
    { name: 'Average (7-8.5 km/L)', value: 8, color: '#3B82F6' },
    { name: 'Maintenance Due', value: 2, color: '#F59E0B' },
  ];

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,Day,OnTimePercent,DelayedMins\nMon,98.2,2\nTue,99.1,1\nWed,97.8,4\nThu,98.8,2\nFri,98.4,3";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Greenfield_Transport_Report_August2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-900">Analytics & Safety Performance Reports</h2>
          <p className="text-xs text-slate-500 mt-1">Greenfield Elementary District • On-Time Reliability, Fuel Telematics & Attendance</p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md flex items-center gap-2 transition-all"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Export Official CSV Report</span>
        </button>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: On-Time Reliability % */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-heading font-bold text-base text-slate-900">Weekly On-Time Reliability (%)</h3>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">Avg 98.4%</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={onTimeData}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis domain={[90, 100]} stroke="#64748b" fontSize={11} />
                <Tooltip />
                <Bar dataKey="reliability" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Morning NFC Onboarding Cumulative Curve */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-heading font-bold text-base text-slate-900">Morning NFC Onboarding Rate</h3>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">1,420 Boarded</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={attendanceData}>
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip />
                <Line type="monotone" dataKey="boarded" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};

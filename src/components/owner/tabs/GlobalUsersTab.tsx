import React, { useState } from 'react';
import { 
  User, 
  Users, 
  Search, 
  ShieldCheck, 
  KeyRound, 
  Lock, 
  CheckCircle2, 
  Clock, 
  LogOut,
  Smartphone,
  Globe
} from 'lucide-react';

export const GlobalUsersTab: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const usersList = [
    { id: 'usr-1', name: 'Dr. Ananya Subramanian', role: 'School Admin', school: 'DPS Bangalore East', email: 'principal@dpsbangalore.edu.in', twoFactor: true, lastLogin: '10 mins ago', ip: '103.22.45.12' },
    { id: 'usr-2', name: 'Captain Ramesh Kumar', role: 'Driver', school: 'DPS Bangalore East', email: 'ramesh.k@busbuddy.in', twoFactor: false, lastLogin: 'Just now', ip: '103.22.45.88' },
    { id: 'usr-3', name: 'Sarah Sharma', role: 'Parent', school: 'DPS Bangalore East', email: 'sarah.s@gmail.com', twoFactor: true, lastLogin: '1 hour ago', ip: '157.34.12.90' },
    { id: 'usr-4', name: 'Rajeshwar Rao', role: 'School Admin', school: 'Kendriya Vidyalaya Delhi', email: 'admin@kvdelhi.edu.in', twoFactor: true, lastLogin: '2 hours ago', ip: '122.160.44.11' },
    { id: 'usr-5', name: 'Dominova HQ Security Admin', role: 'Platform Admin', school: 'Dominova Central HQ', email: 'security@busbuddy.in', twoFactor: true, lastLogin: 'Active session', ip: '10.240.12.88' }
  ];

  const filteredUsers = usersList.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role.toLowerCase() === roleFilter.toLowerCase();
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-purple-600" />
            <h2 className="font-heading font-extrabold text-xl text-slate-900">National User Authentication & Identity Management</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
              2.1M Registered Accounts
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Manage global user credentials, 2FA enforcement, device history, and password resets</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative flex-1 w-full md:w-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search users by name, email, school district..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 font-medium text-slate-900 outline-hidden focus:ring-2 focus:ring-purple-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-600">Role Filter:</span>
          <select 
            value={roleFilter} 
            onChange={e => setRoleFilter(e.target.value)}
            className="p-2 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
          >
            <option value="all">All Roles</option>
            <option value="school admin">School Admins</option>
            <option value="parent">Parents</option>
            <option value="driver">Drivers</option>
            <option value="platform admin">Platform Admins</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">User Identity</th>
                <th className="p-4">Role</th>
                <th className="p-4">School District</th>
                <th className="p-4">2FA Auth Status</th>
                <th className="p-4">Last Activity</th>
                <th className="p-4">IP Address</th>
                <th className="p-4 text-right">Security Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {filteredUsers.map((usr) => (
                <tr key={usr.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-900">
                    <p>{usr.name}</p>
                    <p className="text-xs text-slate-400 font-normal">{usr.email}</p>
                  </td>

                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800">
                      {usr.role}
                    </span>
                  </td>

                  <td className="p-4 text-slate-700">{usr.school}</td>

                  <td className="p-4">
                    {usr.twoFactor ? (
                      <span className="text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Enforced
                      </span>
                    ) : (
                      <span className="text-amber-600 font-bold">Standard</span>
                    )}
                  </td>

                  <td className="p-4 text-slate-600 font-mono text-[11px]">{usr.lastLogin}</td>
                  <td className="p-4 text-slate-500 font-mono text-[11px]">{usr.ip}</td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => alert(`Password reset trigger sent to ${usr.email}`)}
                        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                        <span>Reset Password</span>
                      </button>

                      <button
                        onClick={() => alert(`Forced session logout executed for user ${usr.name}`)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl"
                        title="Force Logout Session"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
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

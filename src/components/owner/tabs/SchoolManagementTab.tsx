import React, { useState } from 'react';
import type { SchoolDistrict } from '../../../types';
import { useTransport } from '../../../context/TransportContext';
import { 
  Building2, 
  Search, 
  PlusCircle, 
  Filter, 
  UserCog, 
  MoreVertical, 
  Ban, 
  CheckCircle2, 
  Trash2, 
  Edit3, 
  Eye,
  CreditCard,
  Users,
  Bus,
  KeyRound
} from 'lucide-react';

interface SchoolManagementTabProps {
  onOpenWizard: () => void;
  onOpenSchoolDetail: (schoolId: string) => void;
}

export const SchoolManagementTab: React.FC<SchoolManagementTabProps> = ({ onOpenWizard, onOpenSchoolDetail }) => {
  const { schools, setCurrentRole, setSelectedSchoolId, updateSchool, deleteSchool } = useTransport();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPlan, setFilterPlan] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredSchools = schools.filter(sch => {
    const matchesSearch = sch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          sch.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          sch.adminContact.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlan = filterPlan === 'all' || sch.plan.toLowerCase() === filterPlan.toLowerCase();
    const matchesStatus = filterStatus === 'all' || sch.status === filterStatus;
    return matchesSearch && matchesPlan && matchesStatus;
  });

  const handleImpersonate = (schoolId: string) => {
    setSelectedSchoolId(schoolId);
    setCurrentRole('admin');
  };

  const handleToggleSuspend = (sch: SchoolDistrict) => {
    const nextStatus = sch.status === 'suspended' ? 'active' : 'suspended';
    updateSchool(sch.id, { status: nextStatus });
  };

  const handleDelete = (sch: SchoolDistrict) => {
    if (confirm(`Permanently delete school district tenant "${sch.name}"?`)) {
      deleteSchool(sch.id);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-purple-600" />
            <h2 className="font-heading font-extrabold text-xl text-slate-900">National School District Management</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
              {schools.length} Districts Registered
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Manage tenant permissions, SaaS plans, ownership, and admin impersonation</p>
        </div>

        <button
          onClick={onOpenWizard}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md shadow-purple-600/20 flex items-center gap-1.5 transition-all"
        >
          <PlusCircle className="w-4 h-4 text-amber-300" />
          <span>Add School (Auto-Provision)</span>
        </button>
      </div>

      {/* Filters & Search Row */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative flex-1 w-full md:w-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search school name, city, principal..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 font-medium text-slate-900 outline-hidden focus:ring-2 focus:ring-purple-600"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-bold text-slate-600">Plan:</span>
            <select 
              value={filterPlan} 
              onChange={e => setFilterPlan(e.target.value)}
              className="p-2 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
            >
              <option value="all">All Plans</option>
              <option value="enterprise">Enterprise</option>
              <option value="pro">Pro</option>
              <option value="basic">Starter</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-600">Status:</span>
            <select 
              value={filterStatus} 
              onChange={e => setFilterStatus(e.target.value)}
              className="p-2 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Schools Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">School District</th>
                <th className="p-4">City / Region</th>
                <th className="p-4">Fleet Buses</th>
                <th className="p-4">Students</th>
                <th className="p-4">SaaS Tier Plan</th>
                <th className="p-4">Monthly MRR</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Command Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {filteredSchools.map((sch) => (
                <tr key={sch.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-900 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-extrabold text-sm border border-purple-100">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm">{sch.name}</p>
                      <p className="text-xs text-slate-400 font-normal">{sch.adminContact}</p>
                    </div>
                  </td>

                  <td className="p-4 font-semibold text-slate-700">{sch.city}, {sch.state}</td>

                  <td className="p-4 font-bold text-blue-600 flex items-center gap-1.5 pt-6">
                    <Bus className="w-3.5 h-3.5" />
                    <span>{sch.busesCount} Buses</span>
                  </td>

                  <td className="p-4 font-semibold text-slate-700">{sch.studentsCount} Students</td>

                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800 border border-purple-200">
                      {sch.plan} Plan
                    </span>
                  </td>

                  <td className="p-4 font-bold text-slate-900">₹{sch.mrrAmount.toLocaleString('en-IN')}/mo</td>

                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      sch.status === 'active' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                      sch.status === 'suspended' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                      'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}>
                      {sch.status}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleImpersonate(sch.id)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-[11px] shadow-2xs flex items-center gap-1"
                        title="Login As School Admin"
                      >
                        <UserCog className="w-3.5 h-3.5 text-amber-300" />
                        <span>Impersonate</span>
                      </button>

                      <button
                        onClick={() => onOpenSchoolDetail(sch.id)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-[11px] shadow-2xs flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5 text-purple-300" />
                        <span>Profile</span>
                      </button>

                      <button
                        onClick={() => handleToggleSuspend(sch)}
                        className={`p-1.5 rounded-xl border transition-all ${
                          sch.status === 'suspended' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                        }`}
                        title={sch.status === 'suspended' ? 'Activate School' : 'Suspend School'}
                      >
                        {sch.status === 'suspended' ? <CheckCircle2 className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => handleDelete(sch)}
                        className="p-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl transition-all"
                        title="Delete School District"
                      >
                        <Trash2 className="w-4 h-4" />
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

import React from 'react';
import { 
  CreditCard, 
  TrendingUp, 
  Download, 
  CheckCircle2, 
  Calendar, 
  Building2, 
  PlusCircle, 
  Sparkles 
} from 'lucide-react';

export const SubscriptionsTab: React.FC = () => {
  const invoices = [
    { id: 'INV-2026-8801', school: 'DPS Bangalore East', plan: 'Enterprise Tier', amount: '₹4,80,000', status: 'PAID', date: '01 Aug 2026', gateway: 'Razorpay Auto-Debit' },
    { id: 'INV-2026-8802', school: 'Kendriya Vidyalaya Delhi', plan: 'Pro Tier', amount: '₹2,80,000', status: 'PAID', date: '28 Jul 2026', gateway: 'HDFC Corporate Banking' },
    { id: 'INV-2026-8803', school: 'Modern School Vasant Vihar', plan: 'Enterprise Tier', amount: '₹4,80,000', status: 'PAID', date: '25 Jul 2026', gateway: 'Razorpay UPI' },
    { id: 'INV-2026-8804', school: 'Bishop Cotton Boys School', plan: 'Pro Tier', amount: '₹2,80,000', status: 'PENDING RENEWAL', date: '05 Aug 2026', gateway: 'Auto-Invoice Sent' }
  ];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-600" />
            <h2 className="font-heading font-extrabold text-xl text-slate-900">National Billing & Subscription Revenue Hub</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
              ₹18.4 Cr Monthly MRR
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Manage Razorpay payment gateways, corporate invoices, coupon codes, and annual renewals</p>
        </div>

        <button 
          onClick={() => alert("Discount promo coupon generated.")}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Create Discount Coupon</span>
        </button>
      </div>

      {/* Plan Revenue Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Enterprise Tier</span>
          <div className="flex items-baseline justify-between">
            <span className="font-heading font-extrabold text-2xl text-purple-700">₹12.8 Cr <span className="text-xs font-normal text-slate-500">/mo</span></span>
            <span className="text-xs font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded">4,200 Schools</span>
          </div>
          <p className="text-xs text-slate-500">₹4,80,000 / year per district • Unlimited fleet & smart NFC cards</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pro Growth Tier</span>
          <div className="flex items-baseline justify-between">
            <span className="font-heading font-extrabold text-2xl text-blue-700">₹4.6 Cr <span className="text-xs font-normal text-slate-500">/mo</span></span>
            <span className="text-xs font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">4,800 Schools</span>
          </div>
          <p className="text-xs text-slate-500">₹2,80,000 / year per district • Up to 35 fleet buses</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Starter Tier</span>
          <div className="flex items-baseline justify-between">
            <span className="font-heading font-extrabold text-2xl text-slate-900">₹1.0 Cr <span className="text-xs font-normal text-slate-500">/mo</span></span>
            <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">1,480 Schools</span>
          </div>
          <p className="text-xs text-slate-500">₹1,20,000 / year per district • Up to 15 fleet buses</p>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-heading font-bold text-base text-slate-900">Recent Corporate SaaS Invoices</h3>
          <button className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> Export Revenue CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Invoice #</th>
                <th className="p-4">School District</th>
                <th className="p-4">SaaS License</th>
                <th className="p-4">Annual Fee</th>
                <th className="p-4">Payment Method</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-mono font-bold text-purple-700">{inv.id}</td>
                  <td className="p-4 font-bold text-slate-900">{inv.school}</td>
                  <td className="p-4 text-slate-600">{inv.plan}</td>
                  <td className="p-4 font-bold text-slate-900">{inv.amount}</td>
                  <td className="p-4 text-slate-500">{inv.gateway}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                      inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => alert(`Downloading PDF receipt for ${inv.id}`)}
                      className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg text-[11px]"
                    >
                      Download PDF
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

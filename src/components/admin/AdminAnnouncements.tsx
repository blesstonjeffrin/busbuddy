import React, { useState } from 'react';
import { useTransport } from '../../context/TransportContext';
import { Megaphone, Send, CheckCircle2, ShieldCheck, Users } from 'lucide-react';

export const AdminAnnouncements: React.FC = () => {
  const { sendAnnouncement } = useTransport();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;
    sendAnnouncement(title, message);
    setSentSuccess(true);
    setTitle('');
    setMessage('');
    setTimeout(() => setSentSuccess(false), 4000);
  };

  const setTemplate = (tTitle: string, tMsg: string) => {
    setTitle(tTitle);
    setMessage(tMsg);
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-900">Emergency Parent Broadcast System</h2>
          <p className="text-xs text-slate-500 mt-1">Send Instant SMS & Push Notifications to Parents across 18 Bus Routes.</p>
        </div>
      </div>

      {sentSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-800 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-bold">Broadcast Sent to 1,420 Parents!</p>
            <p className="text-[11px] text-emerald-700">SMS gateway confirmed dispatch.</p>
          </div>
        </div>
      )}

      {/* Broadcast Form */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-heading font-bold text-base text-slate-900">Compose Message</h3>
          
          {/* Quick Templates */}
          <div className="flex gap-2">
            <button 
              type="button" 
              onClick={() => setTemplate('Weather Advisory: Heavy Rain', 'Due to rain on 5th Ave, buses may run 5-10 minutes slower for safety.')}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              Weather Delay
            </button>
            <button 
              type="button" 
              onClick={() => setTemplate('Early School Dismissal Today', 'School will dismiss at 1:30 PM today. Bus routes start 2 hours earlier.')}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800"
            >
              Early Dismissal
            </button>
          </div>
        </div>

        <form onSubmit={handleBroadcast} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Broadcast Title</label>
            <input 
              type="text" 
              placeholder="e.g. Route #14 Schedule Update" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 font-bold"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Message Body</label>
            <textarea 
              placeholder="Type your emergency announcement here..." 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full p-3 rounded-xl border border-slate-200"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/30 flex items-center justify-center gap-2 transition-all"
          >
            <Send className="w-4 h-4" />
            <span>Dispatch Broadcast SMS to All Parents</span>
          </button>
        </form>

      </div>

    </div>
  );
};

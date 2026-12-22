import React from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  ShieldCheck, 
  BrainCircuit, 
  Activity, 
  Zap, 
  BarChart2 
} from 'lucide-react';

export const AIAnalyticsTab: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 rounded-2xl p-6 text-white border border-purple-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-amber-400" />
            <h2 className="font-heading font-extrabold text-xl text-white">Dominova AI Telematics & Predictive Intelligence</h2>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/30">
              GEMINI TELEMATICS ENGINE
            </span>
          </div>
          <p className="text-xs text-purple-200 mt-1">Real-time driver fatigue prediction, route traffic anomaly detection, and school churn risk forecasting</p>
        </div>

        <button 
          onClick={() => alert("AI Telematics Model retrained on 122,000 daily trip logs.")}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Retrain AI Driver Model</span>
        </button>
      </div>

      {/* AI Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">ANOMALY DETECTOR</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="font-bold text-base text-slate-900">Driver Sudden Acceleration Warning</h3>
          <p className="text-xs text-slate-600">
            AI detected 3 instances of harsh braking on Bus DL-01 (#101) near Outer Ring Road during heavy rain. Recommended automated safety advisory dispatched to driver handset.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">PREDICTIVE REVENUE</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <h3 className="font-bold text-base text-slate-900">Q3 MRR Forecast: ₹21.2 Cr</h3>
          <p className="text-xs text-slate-600">
            Based on current onboarding velocity in Delhi NCR and Hyderabad regions, annual recurring revenue (ARR) is projected to reach ₹254 Cr by December 2026.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">CHURN PREDICTION</span>
            <ShieldCheck className="w-4 h-4 text-blue-500" />
          </div>
          <h3 className="font-bold text-base text-slate-900">0.02% Low Churn Probability</h3>
          <p className="text-xs text-slate-600">
            Parent active daily engagement across 10,480 schools stands at 94.2%. High parent satisfaction score guarantees 99.8% renewal rate.
          </p>
        </div>

      </div>

    </div>
  );
};

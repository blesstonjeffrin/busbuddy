import React, { useState, useEffect } from 'react';
import { useTransport } from '../../context/TransportContext';
import { Advertisement } from '../../types';
import { 
  X, 
  Clock, 
  ExternalLink, 
  Sparkles, 
  Megaphone, 
  CheckCircle2,
  Volume2
} from 'lucide-react';

export const ParentAdModal: React.FC = () => {
  const { 
    currentRole, 
    advertisements, 
    dismissedAdIds, 
    dismissAd, 
    recordAdView, 
    recordAdClick 
  } = useTransport();

  // Find active published ad that has not been dismissed in this session
  const publishedAds = advertisements.filter(a => a.status === 'published' && !dismissedAdIds.includes(a.id));
  const activeAd: Advertisement | undefined = publishedAds[0];

  const [countdown, setCountdown] = useState<number>(5);
  const [hasRecordedView, setHasRecordedView] = useState<boolean>(false);
  const [redirectToast, setRedirectToast] = useState<string | null>(null);

  // Initialize countdown when a new ad opens
  useEffect(() => {
    if (currentRole === 'parent' && activeAd) {
      setCountdown(5);
      if (!hasRecordedView) {
        recordAdView(activeAd.id);
        setHasRecordedView(true);
      }
    }
  }, [currentRole, activeAd?.id]);

  // Countdown timer logic
  useEffect(() => {
    if (currentRole !== 'parent' || !activeAd || countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [currentRole, activeAd, countdown]);

  // Prevent closing on ESC key while countdown > 0
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (countdown === 0 && activeAd) {
          dismissAd(activeAd.id);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [countdown, activeAd, dismissAd]);

  if (currentRole !== 'parent' || !activeAd) {
    return null;
  }

  const handleClose = () => {
    if (countdown > 0) return; // Strict 5-second mandatory protection
    dismissAd(activeAd.id);
  };

  const handleCtaClick = () => {
    recordAdClick(activeAd.id);
    setRedirectToast(`Redirecting to ${activeAd.destinationUrl}...`);
    
    setTimeout(() => {
      window.open(activeAd.destinationUrl, '_blank');
      setRedirectToast(null);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
      
      {/* Modal Container */}
      <div 
        onClick={(e) => e.stopPropagation()} 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden flex flex-col transform animate-in zoom-in-95 duration-200"
      >
        
        {/* Modal Top Header Bar */}
        <div className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between border-b border-slate-800">
          
          {/* Countdown or Sponsored Label */}
          <div className="flex items-center gap-2">
            {countdown > 0 ? (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-extrabold animate-pulse">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                <span>Closing available in {countdown}s</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Promotional Message</span>
              </div>
            )}
          </div>

          {/* Advertiser Brand */}
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">
            {activeAd.advertiserName || 'Dominova Platform'}
          </span>

          {/* Top-Right X Close Button — ONLY SHOWN WHEN COUNTDOWN === 0 */}
          {countdown === 0 ? (
            <button
              onClick={handleClose}
              className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-all transform hover:scale-110 active:scale-90"
              title="Close Advertisement"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <span className="text-[10px] text-slate-500 font-extrabold px-2 py-1 rounded bg-slate-800/80">
              Wait {countdown}s
            </span>
          )}

        </div>

        {/* Redirect Toast Feedback */}
        {redirectToast && (
          <div className="bg-blue-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{redirectToast}</span>
          </div>
        )}

        {/* Media Display Area (IMAGE OR VIDEO) */}
        <div className="relative aspect-video bg-slate-950 overflow-hidden shrink-0 group">
          {activeAd.mediaType === 'image' ? (
            <img 
              src={activeAd.mediaUrl} 
              alt={activeAd.title} 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80';
              }}
            />
          ) : (
            <div className="w-full h-full relative flex items-center justify-center">
              <video 
                src={activeAd.mediaUrl} 
                controls 
                autoPlay 
                loop 
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {activeAd.advertiserName && (
            <div className="absolute top-3 left-3 bg-slate-900/90 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg backdrop-blur-md border border-white/10 shadow-md">
              {activeAd.advertiserName}
            </div>
          )}
        </div>

        {/* Content & Call-To-Action Body */}
        <div className="p-6 space-y-4 bg-white flex-1 flex flex-col justify-between">
          
          <div className="space-y-2">
            {activeAd.title && (
              <h2 className="font-heading font-extrabold text-slate-900 text-xl tracking-tight leading-snug">
                {activeAd.title}
              </h2>
            )}

            {activeAd.description && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {activeAd.description}
              </p>
            )}
          </div>

          {/* Call-To-Action Button Section */}
          <div className="pt-2 space-y-2">
            <button
              onClick={handleCtaClick}
              className="w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-heading font-extrabold text-sm sm:text-base shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2.5 transition-all transform hover:scale-[1.02] active:scale-95"
            >
              <span>{activeAd.buttonText || 'Book Now'}</span>
              <ExternalLink className="w-4 h-4 text-blue-200" />
            </button>

            <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium px-1">
              <span>Verified BusBuddy Platform Partner</span>
              {countdown > 0 ? (
                <span className="text-amber-600 font-bold">Mandatory {countdown}s view</span>
              ) : (
                <button 
                  onClick={handleClose} 
                  className="text-slate-500 hover:text-slate-800 font-bold underline"
                >
                  Dismiss Message
                </button>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

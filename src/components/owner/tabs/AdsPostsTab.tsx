import React, { useState } from 'react';
import { useTransport } from '../../../context/TransportContext';
import { Advertisement, AdStatus, AdMediaType } from '../../../types';
import { 
  Plus, 
  Megaphone, 
  Eye, 
  MousePointerClick, 
  TrendingUp, 
  CheckCircle2, 
  PauseCircle, 
  FileText, 
  Archive, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  Search, 
  Image as ImageIcon, 
  Video, 
  Play,
  Sparkles,
  X,
  Clock,
  Globe,
  Filter
} from 'lucide-react';

interface AdsPostsTabProps {
  onNavigateToCreate: () => void;
  onEditAd: (adId: string) => void;
}

export const AdsPostsTab: React.FC<AdsPostsTabProps> = ({ onNavigateToCreate, onEditAd }) => {
  const { advertisements, setAdStatus, deleteAdvertisement } = useTransport();
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Preview Modal State for "View Ad" button
  const [previewAd, setPreviewAd] = useState<Advertisement | null>(null);

  const totalViews = advertisements.reduce((acc, ad) => acc + ad.views, 0);
  const totalClicks = advertisements.reduce((acc, ad) => acc + ad.clicks, 0);
  const avgCtr = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : '0.0';
  const activePublishedCount = advertisements.filter(a => a.status === 'published').length;

  const filteredAds = advertisements.filter(ad => {
    const matchesStatus = filterStatus === 'all' || ad.status === filterStatus;
    const matchesType = filterType === 'all' || ad.mediaType === filterType;
    const matchesSearch = 
      ad.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ad.advertiserName && ad.advertiserName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (ad.campaignName && ad.campaignName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      ad.buttonText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ad.destinationUrl.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesType && matchesSearch;
  });

  const getStatusBadge = (status: AdStatus) => {
    switch (status) {
      case 'published':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            PUBLISHED
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
            <PauseCircle className="w-3.5 h-3.5 text-amber-500" />
            PAUSED
          </span>
        );
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold">
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            DRAFT
          </span>
        );
      case 'archived':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
            <Archive className="w-3.5 h-3.5 text-rose-500" />
            ARCHIVED
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Main Page Header & Title Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2.5 rounded-xl bg-pink-50 text-pink-600 border border-pink-100">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-heading font-extrabold text-2xl text-slate-900">
                ADVERTISEMENT MANAGEMENT
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage promotional content, image/video ads, and announcements shown to Parent users upon login.
              </p>
            </div>
          </div>
        </div>

        {/* Prominent Direct Create Button */}
        <button
          onClick={onNavigateToCreate}
          className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all shrink-0 active:scale-95"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Create New Post</span>
        </button>
      </div>

      {/* Analytics Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">Total Views</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading font-extrabold text-2xl text-slate-900">{totalViews.toLocaleString()}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Every-login parent tracking</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">Total CTA Clicks</span>
            <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
              <MousePointerClick className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading font-extrabold text-2xl text-slate-900">{totalClicks.toLocaleString()}</p>
          <p className="text-[11px] text-purple-600 font-semibold mt-1">Direct conversions</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">Avg Click-Through (CTR)</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading font-extrabold text-2xl text-slate-900">{avgCtr}%</p>
          <p className="text-[11px] text-slate-500 font-semibold mt-1">High engagement rate</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">Active Published Ads</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading font-extrabold text-2xl text-slate-900">{activePublishedCount}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Showing to Parents</p>
        </div>
      </div>

      {/* FIRST SECTION: UPLOADED ADS / ADVERTISEMENT HISTORY */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden space-y-4 p-6">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-heading font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-blue-600" />
              UPLOADED ADS & ADVERTISEMENT HISTORY
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review, filter, preview, pause, or edit previously published promotional posts.
            </p>
          </div>

          <button
            onClick={onNavigateToCreate}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Post</span>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
          
          {/* Status & Type Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            
            {/* Status Filter */}
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider shrink-0 mr-1">Status:</span>
            {['all', 'published', 'paused', 'draft', 'archived'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-lg text-xs font-bold uppercase transition-all whitespace-nowrap ${
                  filterStatus === st 
                    ? 'bg-slate-900 text-white shadow-xs' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {st}
              </button>
            ))}

            <div className="h-4 w-px bg-slate-300 mx-1 shrink-0" />

            {/* Type Filter */}
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider shrink-0 mr-1">Type:</span>
            {['all', 'image', 'video'].map((tp) => (
              <button
                key={tp}
                onClick={() => setFilterType(tp)}
                className={`px-3 py-1 rounded-lg text-xs font-bold uppercase transition-all whitespace-nowrap ${
                  filterType === tp 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tp}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, advertiser, URL..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Ads Cards History List */}
        <div className="space-y-4 pt-2">
          {filteredAds.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl p-12 text-center border border-dashed border-slate-300">
              <div className="w-12 h-12 bg-white text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xs border border-slate-200">
                <Megaphone className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="font-heading font-bold text-slate-800 text-base">No Advertisements Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                There are no promotional posts matching your filter parameters or search query.
              </p>
              <button
                onClick={onNavigateToCreate}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-blue-700 transition-all flex items-center gap-1.5 mx-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Post</span>
              </button>
            </div>
          ) : (
            filteredAds.map((ad) => {
              const ctr = ad.views > 0 ? ((ad.clicks / ad.views) * 100).toFixed(1) : '0.0';
              return (
                <div 
                  key={ad.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all flex flex-col md:flex-row gap-5 items-start md:items-center justify-between"
                >
                  {/* Left Column: Thumbnail & Details */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    
                    {/* Media Thumbnail */}
                    <div className="relative w-32 h-22 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-200 shadow-xs group">
                      {ad.mediaType === 'image' ? (
                        <img 
                          src={ad.mediaUrl} 
                          alt={ad.title} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=400&q=80';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full bg-slate-900 flex items-center justify-center relative">
                          <video src={ad.mediaUrl} className="w-full h-full object-cover opacity-80" />
                          <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center">
                            <Play className="w-6 h-6 text-white fill-white" />
                          </div>
                        </div>
                      )}

                      {/* Media Source & Type Indicator */}
                      <span className="absolute bottom-1.5 left-1.5 right-1.5 px-1.5 py-0.5 rounded bg-slate-900/90 text-[9px] font-extrabold text-white uppercase backdrop-blur-xs flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          {ad.mediaType === 'image' ? <ImageIcon className="w-2.5 h-2.5 text-blue-400" /> : <Video className="w-2.5 h-2.5 text-purple-400" />}
                          {ad.mediaType}
                        </span>
                        {ad.mediaSource && (
                          <span className="text-[8px] text-amber-300 font-mono">
                            {ad.mediaSource === 'local' ? 'LOCAL' : 'URL'}
                          </span>
                        )}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {getStatusBadge(ad.status)}

                        {ad.advertiserName && (
                          <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                            {ad.advertiserName}
                          </span>
                        )}

                        {ad.campaignName && (
                          <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                            {ad.campaignName}
                          </span>
                        )}
                      </div>

                      <h3 className="font-heading font-extrabold text-slate-900 text-base tracking-tight truncate">
                        {ad.title}
                      </h3>

                      {ad.description && (
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {ad.description}
                        </p>
                      )}

                      <div className="flex items-center gap-4 pt-1 text-[11px] text-slate-500 flex-wrap">
                        <span>CTA: <strong className="text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-100">{ad.buttonText}</strong></span>
                        <a 
                          href={ad.destinationUrl} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="flex items-center gap-1 text-slate-600 hover:text-blue-600 font-medium truncate max-w-[220px]"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{ad.destinationUrl}</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Performance Metrics */}
                  <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200/80 w-full md:w-auto shrink-0 text-center">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase block">Views</span>
                      <span className="font-heading font-extrabold text-sm text-slate-900">{ad.views.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase block">Clicks</span>
                      <span className="font-heading font-extrabold text-sm text-purple-600">{ad.clicks.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase block">CTR</span>
                      <span className="font-heading font-extrabold text-sm text-emerald-600">{ctr}%</span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center gap-2 w-full md:w-auto shrink-0 justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                    
                    {/* View Preview Button */}
                    <button
                      onClick={() => setPreviewAd(ad)}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
                      title="View Full Parent Preview"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-600" />
                      <span>View</span>
                    </button>

                    {/* Pause / Resume Button */}
                    {ad.status === 'published' ? (
                      <button
                        onClick={() => setAdStatus(ad.id, 'paused')}
                        className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold flex items-center gap-1 transition-all"
                        title="Pause Advertisement"
                      >
                        <PauseCircle className="w-3.5 h-3.5 text-amber-600" />
                        <span>Pause</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => setAdStatus(ad.id, 'published')}
                        className="px-3 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-all"
                        title="Publish Advertisement Live"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Resume</span>
                      </button>
                    )}

                    {/* Edit Button */}
                    <button
                      onClick={() => onEditAd(ad.id)}
                      className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold flex items-center gap-1 transition-all"
                      title="Edit Advertisement"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                      <span>Edit</span>
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => deleteAdvertisement(ad.id)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-bold transition-all"
                      title="Delete Advertisement"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              );
            })
          )}
        </div>

      </div>

      {/* FULL AD PREVIEW MODAL FOR "VIEW" ACTION */}
      {previewAd && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="font-heading font-extrabold text-xs uppercase tracking-wider text-slate-200">
                  ADMIN PREVIEW MODE
                </span>
              </div>
              <button
                onClick={() => setPreviewAd(null)}
                className="p-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Media Area */}
            <div className="relative aspect-video bg-slate-950 overflow-hidden">
              {previewAd.mediaType === 'image' ? (
                <img src={previewAd.mediaUrl} alt={previewAd.title} className="w-full h-full object-cover" />
              ) : (
                <video src={previewAd.mediaUrl} controls autoPlay loop className="w-full h-full object-cover" />
              )}
              {previewAd.advertiserName && (
                <div className="absolute top-3 left-3 bg-slate-900/90 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg backdrop-blur-xs">
                  {previewAd.advertiserName}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="p-6 space-y-4 bg-white">
              <h2 className="font-heading font-extrabold text-slate-900 text-xl tracking-tight">
                {previewAd.title}
              </h2>

              {previewAd.description && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  {previewAd.description}
                </p>
              )}

              <div className="pt-2">
                <a
                  href={previewAd.destinationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2"
                >
                  <span>{previewAd.buttonText}</span>
                  <ExternalLink className="w-4 h-4 text-blue-200" />
                </a>
                <p className="text-[10px] text-center text-slate-400 mt-2">
                  Destination: <span className="underline">{previewAd.destinationUrl}</span>
                </p>
              </div>
            </div>

            <div className="bg-slate-100 px-5 py-3 border-t border-slate-200 text-right">
              <button
                onClick={() => setPreviewAd(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Close Preview
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

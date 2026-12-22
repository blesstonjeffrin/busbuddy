import React, { useState, useEffect, useRef } from 'react';
import { useTransport } from '../../../context/TransportContext';
import { Advertisement, AdMediaType, AdStatus } from '../../../types';
import { 
  Image as ImageIcon, 
  Video, 
  Upload, 
  Sparkles, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  X, 
  Check, 
  Megaphone,
  Globe,
  Clock,
  Link as LinkIcon,
  HardDrive
} from 'lucide-react';

interface CreateEditAdTabProps {
  adIdToEdit?: string | null;
  onFinished: () => void;
}

const SAMPLE_IMAGE_PRESETS = [
  {
    name: 'Dominova STEM & AI Summer Camp 2026',
    url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80',
    dimensions: '1200 x 675',
    fileName: 'stem_summer_camp.jpg'
  },
  {
    name: 'School Bus EV Safety Upgrade Drive',
    url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
    dimensions: '1200 x 800',
    fileName: 'ev_safety_fleet.jpg'
  },
  {
    name: 'Annual Inter-School Sports & Athletics Fest',
    url: 'https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&w=1200&q=80',
    dimensions: '1200 x 750',
    fileName: 'sports_fest_2026.jpg'
  }
];

const SAMPLE_VIDEO_PRESETS = [
  {
    name: 'Dominova Fleet Safety Tech (15s MP4)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: 15,
    fileName: 'fleet_safety_tech.mp4'
  },
  {
    name: 'Zero-Emission EV Transit Showcase (12s MP4)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    duration: 12,
    fileName: 'ev_transit_showcase.mp4'
  }
];

const QUICK_CTA_PRESETS = ['Learn More', 'Book Now', 'Register Now', 'Visit Website', 'Apply Now', 'Contact Us'];

export const CreateEditAdTab: React.FC<CreateEditAdTabProps> = ({ adIdToEdit, onFinished }) => {
  const { advertisements, createAdvertisement, updateAdvertisement } = useTransport();

  const editingAd = adIdToEdit ? advertisements.find(a => a.id === adIdToEdit) : null;

  // Form States
  const [mediaType, setMediaType] = useState<AdMediaType>('image');
  const [sourceMode, setSourceMode] = useState<'upload' | 'url'>('upload');
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [mediaDimensions, setMediaDimensions] = useState<string>('1200 x 675');
  const [videoDurationSeconds, setVideoDurationSeconds] = useState<number>(15);

  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [advertiserName, setAdvertiserName] = useState<string>('Dominova Partner Services');
  const [campaignName, setCampaignName] = useState<string>('Summer Campaign 2026');

  const [buttonText, setButtonText] = useState<string>('Learn More');
  const [destinationUrl, setDestinationUrl] = useState<string>('https://example.com/promotions');

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Validation & Feedback
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Load existing ad if editing
  useEffect(() => {
    if (editingAd) {
      setMediaType(editingAd.mediaType);
      setSourceMode(editingAd.mediaSource === 'local' ? 'upload' : 'url');
      setMediaUrl(editingAd.mediaUrl);
      setFileName(editingAd.fileName || '');
      setMediaDimensions(editingAd.mediaDimensions || '1200 x 675');
      setVideoDurationSeconds(editingAd.videoDurationSeconds || 15);
      setTitle(editingAd.title || '');
      setDescription(editingAd.description || '');
      setAdvertiserName(editingAd.advertiserName || 'Dominova Partner Services');
      setCampaignName(editingAd.campaignName || '');
      setButtonText(editingAd.buttonText || 'Learn More');
      setDestinationUrl(editingAd.destinationUrl || '');
    } else {
      // Default initial preset
      setMediaUrl(SAMPLE_IMAGE_PRESETS[0].url);
      setFileName(SAMPLE_IMAGE_PRESETS[0].fileName);
      setSourceMode('upload');
      setTitle('Dominova STEM & AI Leadership Summer Camp 2026');
      setDescription('Exclusive 2-week hands-on Robotics, Coding & AI workshop for students Grades 4-10. Partnered with top tech mentors!');
    }
  }, [editingAd]);

  // Handle local file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setMediaUrl(objectUrl);
      setFileName(file.name);
      setSourceMode('upload');
      if (errors.media) setErrors({ ...errors, media: '' });
    }
  };

  const handleSelectImagePreset = (preset: typeof SAMPLE_IMAGE_PRESETS[0]) => {
    setMediaType('image');
    setMediaUrl(preset.url);
    setFileName(preset.fileName);
    setMediaDimensions(preset.dimensions);
    if (!title) setTitle(preset.name);
    if (errors.media) setErrors({ ...errors, media: '' });
  };

  const handleSelectVideoPreset = (preset: typeof SAMPLE_VIDEO_PRESETS[0]) => {
    setMediaType('video');
    setMediaUrl(preset.url);
    setFileName(preset.fileName);
    setVideoDurationSeconds(preset.duration);
    if (!title) setTitle(preset.name);
    if (errors.media) setErrors({ ...errors, media: '' });
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!mediaUrl.trim()) {
      newErrors.media = mediaType === 'image' ? 'Please upload or provide an image URL.' : 'Please upload or provide a video URL.';
    }
    if (!buttonText.trim()) {
      newErrors.buttonText = 'Please enter text for the Call to Action button.';
    }
    if (!destinationUrl.trim()) {
      newErrors.destinationUrl = 'Please enter a valid destination URL.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = (targetStatus: AdStatus) => {
    if (!validate()) return;

    const payload = {
      title: title.trim() || 'Special Promotional Offer',
      description: description.trim(),
      mediaType,
      mediaUrl: mediaUrl.trim(),
      mediaSource: sourceMode === 'upload' ? 'local' as const : 'url' as const,
      fileName: fileName || (mediaType === 'image' ? 'ad_banner.jpg' : 'ad_promo.mp4'),
      mediaDimensions,
      videoDurationSeconds,
      buttonText: buttonText.trim(),
      destinationUrl: destinationUrl.trim(),
      advertiserName: advertiserName.trim() || 'Dominova Partner',
      campaignName: campaignName.trim(),
      status: targetStatus
    };

    if (editingAd) {
      updateAdvertisement(editingAd.id, payload);
      setSuccessToast(`Advertisement updated successfully as ${targetStatus.toUpperCase()}`);
    } else {
      createAdvertisement(payload);
      setSuccessToast(`Advertisement published successfully as ${targetStatus.toUpperCase()}`);
    }

    setTimeout(() => {
      onFinished();
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      
      {/* Top Breadcrumb Header */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onFinished}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-2 transition-all shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Ads Management</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSave('draft')}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all"
          >
            Save Draft
          </button>
          <button
            onClick={() => handleSave('published')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Publish Advertisement</span>
          </button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successToast && (
        <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
          <span className="font-bold text-sm">{successToast}</span>
        </div>
      )}

      {/* Page Title */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <Megaphone className="w-5.5 h-5.5" />
          </div>
          <div>
            <h1 className="font-heading font-extrabold text-2xl text-slate-900">
              {editingAd ? 'Edit Advertisement' : 'Create New Advertisement Post'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure promotional content, media assets, CTA buttons, and destination URLs for Parents.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Form Inputs (Left 7 cols) vs Live Interactive Preview (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Section 1: Media Type Selection (IMAGE AD vs VIDEO AD) */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
            <h2 className="font-heading font-extrabold text-base text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center">1</span>
              Choose Media Type
            </h2>

            <div className="grid grid-cols-2 gap-4">
              {/* IMAGE AD CARD */}
              <button
                type="button"
                onClick={() => {
                  setMediaType('image');
                  if (!mediaUrl || mediaType === 'video') {
                    handleSelectImagePreset(SAMPLE_IMAGE_PRESETS[0]);
                  }
                }}
                className={`p-5 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between h-36 ${
                  mediaType === 'image' 
                    ? 'border-blue-600 bg-blue-50/50 shadow-md ring-2 ring-blue-500/10' 
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl ${mediaType === 'image' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  {mediaType === 'image' && (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-heading font-extrabold text-slate-900 text-sm">IMAGE AD</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Static banner image advertisement</p>
                </div>
              </button>

              {/* VIDEO AD CARD */}
              <button
                type="button"
                onClick={() => {
                  setMediaType('video');
                  if (!mediaUrl || mediaType === 'image') {
                    handleSelectVideoPreset(SAMPLE_VIDEO_PRESETS[0]);
                  }
                }}
                className={`p-5 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between h-36 ${
                  mediaType === 'video' 
                    ? 'border-purple-600 bg-purple-50/50 shadow-md ring-2 ring-purple-500/10' 
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl ${mediaType === 'video' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <Video className="w-6 h-6" />
                  </div>
                  {mediaType === 'video' && (
                    <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-heading font-extrabold text-slate-900 text-sm">VIDEO AD</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Embedded promo video with audio/loop</p>
                </div>
              </button>
            </div>

            {/* Media Source Options: LOCAL UPLOAD vs URL */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800">
                  Provide {mediaType === 'image' ? 'Image' : 'Video'} Asset:
                </label>
                
                {/* Source Mode Toggle Tabs */}
                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setSourceMode('upload')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      sourceMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>Upload from Device</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceMode('url')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      sourceMode === 'url' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>Provide URL</span>
                  </button>
                </div>
              </div>

              {/* OPTION A: LOCAL UPLOAD */}
              {sourceMode === 'upload' ? (
                <div className="p-5 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl bg-slate-50/80 text-center space-y-3 transition-all">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept={mediaType === 'image' ? 'image/*' : 'video/*'}
                    className="hidden"
                  />
                  
                  <div className="w-12 h-12 bg-white text-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-xs border border-slate-200">
                    <Upload className="w-6 h-6" />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Click to choose local {mediaType} file from your computer
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {mediaType === 'image' ? 'Supports JPG, PNG, WEBP up to 10MB' : 'Supports MP4, WEBM up to 50MB'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
                  >
                    Select File
                  </button>
                </div>
              ) : (
                /* OPTION B: MEDIA URL INPUT */
                <div className="space-y-2">
                  <div className="relative">
                    <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={mediaUrl}
                      onChange={(e) => {
                        setMediaUrl(e.target.value);
                        setFileName('url_asset');
                        if (errors.media) setErrors({ ...errors, media: '' });
                      }}
                      placeholder={mediaType === 'image' ? 'https://example.com/banner.jpg' : 'https://example.com/video.mp4'}
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              {errors.media && (
                <p className="text-xs text-rose-600 font-bold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.media}
                </p>
              )}

              {/* MEDIA SOURCE INDICATOR & CURRENT FILE SUMMARY */}
              {mediaUrl && (
                <div className="p-3 bg-slate-100/80 rounded-xl border border-slate-200 flex items-center justify-between text-xs text-slate-700">
                  <div className="flex items-center gap-2 truncate">
                    <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-extrabold uppercase font-mono">
                      {sourceMode === 'upload' ? 'LOCAL UPLOAD' : 'MEDIA URL'}
                    </span>
                    <span className="font-bold truncate max-w-[200px]">{fileName || 'Active Asset'}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setMediaUrl('');
                      setFileName('');
                    }}
                    className="text-xs font-bold text-rose-600 hover:underline shrink-0"
                  >
                    Clear Asset
                  </button>
                </div>
              )}

              {/* Sample Prototype Presets */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 block mb-1.5">Quick Prototype Sample Media Presets:</span>
                <div className="flex flex-wrap gap-2">
                  {mediaType === 'image' ? (
                    SAMPLE_IMAGE_PRESETS.map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectImagePreset(p)}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                          mediaUrl === p.url 
                            ? 'bg-blue-600 text-white border-blue-600' 
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                        }`}
                      >
                        {p.name.split(' ')[0]} {p.name.split(' ')[1]} Banner
                      </button>
                    ))
                  ) : (
                    SAMPLE_VIDEO_PRESETS.map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectVideoPreset(p)}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                          mediaUrl === p.url 
                            ? 'bg-purple-600 text-white border-purple-600' 
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                        }`}
                      >
                        {p.name}
                      </button>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Section 2: Call To Action Button Configuration */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h2 className="font-heading font-extrabold text-base text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center">2</span>
              Call To Action Button Configuration
            </h2>

            {/* Button Text Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Button Text <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={buttonText}
                onChange={(e) => {
                  setButtonText(e.target.value);
                  if (errors.buttonText) setErrors({ ...errors, buttonText: '' });
                }}
                placeholder="e.g. Learn More, Book Now, Register Now"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              {errors.buttonText && (
                <p className="text-xs text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.buttonText}
                </p>
              )}

              {/* Quick CTA Pill Presets */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_CTA_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setButtonText(preset);
                      if (errors.buttonText) setErrors({ ...errors, buttonText: '' });
                    }}
                    className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border transition-all ${
                      buttonText === preset 
                        ? 'bg-blue-600 text-white border-blue-600' 
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200'
                    }`}
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Destination URL Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Destination URL <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={destinationUrl}
                  onChange={(e) => {
                    setDestinationUrl(e.target.value);
                    if (errors.destinationUrl) setErrors({ ...errors, destinationUrl: '' });
                  }}
                  placeholder="https://example.com/promotion"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
              {errors.destinationUrl && (
                <p className="text-xs text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.destinationUrl}
                </p>
              )}
            </div>
          </div>

          {/* Section 3: Advertisement Details */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h2 className="font-heading font-extrabold text-base text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center">3</span>
              Advertisement Details & Metadata
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Advertisement Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Summer Science Festival"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Advertiser / Brand Name</label>
                <input
                  type="text"
                  value={advertiserName}
                  onChange={(e) => setAdvertiserName(e.target.value)}
                  placeholder="e.g. Dominova Tech & EdTech"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Advertisement Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary shown inside the modal below the banner..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Campaign Name</label>
              <input
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="e.g. Q3 Summer Acquisition Drive"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

        </div>

        {/* Right Column: Live Interactive Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-4 sticky top-6">
          <div className="bg-slate-900 rounded-3xl p-5 text-white shadow-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="font-heading font-extrabold text-xs uppercase tracking-wider text-slate-200">
                  LIVE PARENT MODAL PREVIEW
                </span>
              </div>
              <span className="text-[10px] font-mono bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded">
                Interactive
              </span>
            </div>

            {/* Simulated Parent Dashboard Frame */}
            <div className="bg-slate-950/80 p-4 rounded-2xl relative min-h-[440px] flex items-center justify-center border border-slate-800/80 overflow-hidden">
              
              {/* Simulated Modal Card */}
              <div className="relative z-10 w-full max-w-sm bg-white text-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
                
                {/* Countdown Bar */}
                <div className="bg-slate-900 text-white px-3 py-2 flex items-center justify-between text-[11px] font-bold">
                  <div className="flex items-center gap-1.5 text-amber-400">
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                    <span>Closing available in 5s</span>
                  </div>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">SPONSORED</span>
                </div>

                {/* Media Banner */}
                <div className="relative aspect-video bg-slate-900 overflow-hidden">
                  {mediaUrl ? (
                    mediaType === 'image' ? (
                      <img src={mediaUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <video src={mediaUrl} controls autoPlay loop muted className="w-full h-full object-cover" />
                    )
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-2 p-4 text-center">
                      <ImageIcon className="w-8 h-8 opacity-40" />
                      <span className="text-xs font-bold">Select media asset to preview image or video</span>
                    </div>
                  )}

                  {advertiserName && (
                    <div className="absolute top-2 left-2 bg-slate-900/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
                      {advertiserName}
                    </div>
                  )}
                </div>

                {/* Content Details */}
                <div className="p-4 space-y-3">
                  {title && (
                    <h3 className="font-heading font-extrabold text-base text-slate-900 leading-snug">
                      {title}
                    </h3>
                  )}

                  {description && (
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {description}
                    </p>
                  )}

                  {/* Configured Call to Action Button */}
                  <div className="pt-2">
                    <a
                      href={destinationUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.preventDefault()}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all transform active:scale-98"
                    >
                      <span>{buttonText || 'Learn More'}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-blue-200" />
                    </a>
                    <p className="text-[10px] text-center text-slate-400 mt-1.5 truncate">
                      Opens: <span className="underline">{destinationUrl || 'https://example.com'}</span>
                    </p>
                  </div>
                </div>

              </div>

            </div>

            {/* Bottom Save/Publish Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => handleSave('draft')}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs transition-all"
              >
                Save Draft
              </button>

              <button
                onClick={() => handleSave('published')}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-extrabold text-xs shadow-lg shadow-blue-600/30 flex items-center justify-center gap-1.5 transition-all"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Publish Now</span>
              </button>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  X,
  Upload,
  Image as ImageIcon,
  MapPin,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Tag,
  Check,
  AlertCircle,
  LogIn,
  Loader2,
} from 'lucide-react';
import { LostFoundItem, Category, ItemType } from '../types';
import { CATEGORIES, CAMPUS_ZONES, PRESET_IMAGE_OPTIONS } from '../data/sampleData';
import { compressImageFile } from '../utils/imageCompress';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (item: Omit<LostFoundItem, 'id' | 'createdAt' | 'status'>) => Promise<void> | void;
  defaultType?: ItemType;
  user: FirebaseUser | null;
  onSignIn: () => Promise<FirebaseUser | null>;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  defaultType = 'lost',
  user,
  onSignIn,
}) => {
  const [type, setType] = useState<ItemType>(defaultType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Electronics');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [campusZone, setCampusZone] = useState<LostFoundItem['campusZone']>('Central Quad');
  const [imageUrl, setImageUrl] = useState('');
  const [customImageFile, setCustomImageFile] = useState<string | null>(null);

  // Contact info
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [studentId, setStudentId] = useState('');
  const [departmentOrDorm, setDepartmentOrDorm] = useState('');
  const [preferredContact, setPreferredContact] = useState<'email' | 'phone' | 'any'>('email');

  // Type-specific fields
  const [rewardBounty, setRewardBounty] = useState('');
  const [currentHoldingLocation, setCurrentHoldingLocation] = useState('');
  const [verificationQuestion, setVerificationQuestion] = useState('');

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setType(defaultType);
      setErrors({});
      if (!imageUrl && !customImageFile) {
        setImageUrl(PRESET_IMAGE_OPTIONS[0].url);
      }
      if (user) {
        if (!name.trim() && user.displayName) setName(user.displayName);
        if (!email.trim() && user.email) setEmail(user.email);
      }
    }
  }, [isOpen, defaultType, user]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: 'Please choose an image under 10MB' }));
      return;
    }

    setIsCompressing(true);
    try {
      const compressedDataUrl = await compressImageFile(file);
      setCustomImageFile(compressedDataUrl);
      setImageUrl(compressedDataUrl);
      setErrors((prev) => {
        const rest = { ...prev };
        delete rest.image;
        return rest;
      });
    } catch {
      setErrors((prev) => ({ ...prev, image: 'Could not process image. Please try another file.' }));
    } finally {
      setIsCompressing(false);
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (title.trim().length < 2) newErrors.title = 'Item name must be at least 2 characters';
    if (description.trim().length < 5)
      newErrors.description = 'Please provide a clear description (at least 5 characters)';
    if (location.trim().length < 2) newErrors.location = 'Campus location is required';
    if (!date) newErrors.date = 'Date is required';
    if (!name.trim()) newErrors.name = 'Your name is required';
    if (!email.trim() || !email.includes('@')) newErrors.email = 'Valid email is required';

    if (type === 'found' && !currentHoldingLocation.trim()) {
      newErrors.currentHoldingLocation =
        'Please specify where this item is currently held (or if it is with you)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetFormFields = () => {
    setTitle('');
    setDescription('');
    setTime('');
    setLocation('');
    setCustomImageFile(null);
    setImageUrl(PRESET_IMAGE_OPTIONS[0].url);
    setRewardBounty('');
    setCurrentHoldingLocation('');
    setVerificationQuestion('');
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await onSignIn();
        if (!activeUser) {
          setIsSubmitting(false);
          return;
        }
      }

      const finalImage =
        customImageFile ||
        imageUrl ||
        'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80';

      await onSubmit({
        type,
        title: title.trim(),
        category,
        description: description.trim(),
        date,
        time: time || undefined,
        location: location.trim(),
        campusZone,
        imageUrl: finalImage,
        contact: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          studentId: studentId.trim() || undefined,
          departmentOrDorm: departmentOrDorm.trim() || undefined,
          preferredContact,
        },
        rewardBounty: type === 'lost' && rewardBounty.trim() ? rewardBounty.trim() : undefined,
        currentHoldingLocation:
          type === 'found' && currentHoldingLocation.trim()
            ? currentHoldingLocation.trim()
            : undefined,
        verificationQuestion:
          type === 'found' && verificationQuestion.trim() ? verificationQuestion.trim() : undefined,
      });

      resetFormFields();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div
        className="relative bg-[#0d101a] rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-violet-500/30 neumorphic-panel text-slate-100"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-[#121626] flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>{type === 'lost' ? 'Report a Lost Item' : 'Report a Found Belonging'}</span>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                Cloud Synced
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Saved securely to FindIE so you receive real-time alerts if a match is found.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Cloud Auth Banner if not signed in */}
          {!user && (
            <div className="p-3.5 rounded-xl bg-violet-950/50 border border-violet-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-200">
                <strong className="text-cyan-300">Instant Real-Time Alerts:</strong> Sign in with Google when submitting so we can save your report and alert you when it is found.
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In Now</span>
              </button>
            </div>
          )}

          {/* Segmented Type Switcher */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Report Category
            </label>
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#090b14] rounded-xl border border-white/5">
              <button
                type="button"
                onClick={() => setType('lost')}
                className={`py-2 px-4 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  type === 'lost'
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-950/60'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                I Lost Something
              </button>
              <button
                type="button"
                onClick={() => setType('found')}
                className={`py-2 px-4 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  type === 'found'
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-950/60'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                I Found Something
              </button>
            </div>
          </div>

          {/* Section 1: Item Specifics */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Tag className="w-4 h-4 text-violet-400" />
              <span>Item Details</span>
            </h3>

            {/* Item Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Item Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  type === 'lost'
                    ? 'e.g. Apple AirPods Pro (2nd Gen) in White Case'
                    : 'e.g. Teal Hydro Flask 32oz with National Park Stickers'
                }
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[#090b14] border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                  errors.title
                    ? 'border-rose-500 ring-rose-500/20'
                    : 'border-slate-700 focus:border-violet-400 focus:ring-violet-500/30'
                }`}
              />
              {errors.title && (
                <p className="mt-1 text-xs text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.title}
                </p>
              )}
            </div>

            {/* Category & Campus Zone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Category <span className="text-rose-400">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-400"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Campus Zone <span className="text-rose-400">*</span>
                </label>
                <select
                  value={campusZone}
                  onChange={(e) => setCampusZone(e.target.value as LostFoundItem['campusZone'])}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-400"
                >
                  {CAMPUS_ZONES.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Detailed Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={3}
                maxLength={1500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include color, model, scratches, case, brand markings, or stickers to help identify it."
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[#090b14] border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                  errors.description
                    ? 'border-rose-500 ring-rose-500/20'
                    : 'border-slate-700 focus:border-violet-400 focus:ring-violet-500/30'
                }`}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.description}
                </p>
              )}
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Date {type === 'lost' ? 'Lost' : 'Discovered'} <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Approximate Time (Optional)
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-400"
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Specific Location <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  maxLength={200}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Science & Engineering Library, 3rd Floor Study Cubicle #14"
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090b14] border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                    errors.location ? 'border-rose-500 ring-rose-500/20' : 'border-slate-700 focus:border-violet-400'
                  }`}
                />
              </div>
              {errors.location && (
                <p className="mt-1 text-xs text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.location}
                </p>
              )}
            </div>

            {/* Found Specific */}
            {type === 'found' && (
              <div className="p-4 bg-[#14182b] rounded-xl border border-cyan-500/30 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-300 mb-1">
                    Current Holding Location <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={250}
                    value={currentHoldingLocation}
                    onChange={(e) => setCurrentHoldingLocation(e.target.value)}
                    placeholder="e.g. Left at Main Library Front Desk, OR Kept safely with me"
                    className="w-full px-3 py-2 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                  {errors.currentHoldingLocation && (
                    <p className="mt-1 text-xs text-rose-400">{errors.currentHoldingLocation}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-cyan-300 mb-1">
                    Proof-of-Ownership Question (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={250}
                    value={verificationQuestion}
                    onChange={(e) => setVerificationQuestion(e.target.value)}
                    placeholder="e.g. What color is the keychain? What is the phone wallpaper?"
                    className="w-full px-3 py-2 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    The claimant must answer this question to prove ownership before retrieving.
                  </p>
                </div>
              </div>
            )}

            {/* Lost Specific: Reward Bounty */}
            {type === 'lost' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Optional Reward / Bounty
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={rewardBounty}
                  onChange={(e) => setRewardBounty(e.target.value)}
                  placeholder="e.g. $25 Cash Reward or Free Coffee on me!"
                  className="w-full px-3 py-2 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-400"
                />
              </div>
            )}
          </div>

          {/* Section 2: Photo Upload & Presets */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <ImageIcon className="w-4 h-4 text-violet-400" />
              <span>Item Photo</span>
            </h3>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <label className="w-full sm:w-1/2 flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-700 hover:border-violet-500 rounded-xl cursor-pointer bg-[#090b14] hover:bg-violet-950/20 transition-colors">
                {isCompressing ? (
                  <Loader2 className="w-6 h-6 text-cyan-400 animate-spin mb-1" />
                ) : (
                  <Upload className="w-6 h-6 text-slate-400 mb-1" />
                )}
                <span className="text-xs font-bold text-violet-400">
                  {isCompressing ? 'Optimizing Photo...' : 'Upload Photo from Device'}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5">Auto-compressed for fast cloud sync</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <div className="w-full sm:w-1/2 flex items-center gap-3 p-3 bg-[#121626] rounded-xl border border-slate-800">
                <img
                  src={imageUrl}
                  alt="Item preview"
                  className="w-16 h-16 rounded-lg object-cover border border-slate-700 bg-black shrink-0"
                />
                <div className="text-xs text-slate-300 flex-1 min-w-0">
                  <p className="font-bold text-white">Current Photo</p>
                  <p className="truncate text-slate-400 text-[11px] mt-0.5">
                    {customImageFile ? 'Custom uploaded image' : 'Selected preset photo'}
                  </p>
                </div>
              </div>
            </div>
            {errors.image && (
              <p className="text-xs text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.image}
              </p>
            )}

            <div>
              <p className="text-xs text-slate-400 mb-2">Or select a quick stock photo matching the item:</p>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_IMAGE_OPTIONS.slice(0, 8).map((preset) => {
                  const isSelected = imageUrl === preset.url;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setImageUrl(preset.url);
                        setCustomImageFile(null);
                      }}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-violet-600 text-white border-violet-500 shadow-sm'
                          : 'bg-[#121626] text-slate-300 border-slate-700 hover:bg-slate-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 3: Contact Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <User className="w-4 h-4 text-violet-400" />
              <span>Your Contact Info (Private &amp; Protected)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Name <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya Lin"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090b14] border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                      errors.name ? 'border-rose-500 ring-rose-500/20' : 'border-slate-700 focus:border-violet-400'
                    }`}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs text-rose-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  University / Contact Email <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    maxLength={150}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@university.edu"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090b14] border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                      errors.email ? 'border-rose-500 ring-rose-500/20' : 'border-slate-700 focus:border-violet-400'
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Phone / WhatsApp (Optional)
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Department / Dorm Hall (Optional)
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={departmentOrDorm}
                  onChange={(e) => setDepartmentOrDorm(e.target.value)}
                  placeholder="e.g. Computer Science, Maple Hall 3B"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Student ID (Private, Optional)
                </label>
                <input
                  type="text"
                  maxLength={50}
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. ST-90281"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#090b14] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Preferred Method of Contact
                </label>
                <div className="flex gap-4 text-xs text-slate-300 pb-2">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="preferredContact"
                      value="email"
                      checked={preferredContact === 'email'}
                      onChange={() => setPreferredContact('email')}
                      className="text-violet-500 focus:ring-violet-400"
                    />
                    <span>Email</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="preferredContact"
                      value="phone"
                      checked={preferredContact === 'phone'}
                      onChange={() => setPreferredContact('phone')}
                      className="text-violet-500 focus:ring-violet-400"
                    />
                    <span>Phone</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="preferredContact"
                      value="any"
                      checked={preferredContact === 'any'}
                      onChange={() => setPreferredContact('any')}
                      className="text-violet-500 focus:ring-violet-400"
                    />
                    <span>Either</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Submit and Cancel Footer */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isCompressing}
              className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 rounded-xl shadow-lg shadow-violet-950/60 border border-violet-400/30 transition-all cursor-pointer flex items-center gap-2"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>
                {isSubmitting
                  ? 'Saving to FindIE Cloud...'
                  : !user
                  ? 'Sign In & Publish Report'
                  : type === 'lost'
                  ? 'Publish Lost Item Report'
                  : 'Publish Found Belonging'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

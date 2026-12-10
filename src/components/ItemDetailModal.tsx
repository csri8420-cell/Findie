import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  X,
  MapPin,
  Calendar,
  Mail,
  Phone,
  Gift,
  ShieldCheck,
  CheckCircle2,
  Printer,
  Send,
  Copy,
  Check,
  Trash2,
  SplitSquareVertical,
  BellRing,
  Lock,
  LogIn,
  Loader2,
  XCircle,
} from 'lucide-react';
import { LostFoundItem, ClaimRequest, ItemPrivateContact } from '../types';
import { fetchOwnerPrivateContact } from '../services/firestoreService';

export type DetailModalTab = 'details' | 'found_alert' | 'contact' | 'claim';

interface ItemDetailModalProps {
  item: LostFoundItem | null;
  initialTab?: DetailModalTab;
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onSignIn: () => Promise<User | null>;
  claimsForItem: ClaimRequest[];
  onToggleStatus: (itemId: string, status: LostFoundItem['status']) => Promise<void> | void;
  onDelete: (itemId: string) => Promise<void> | void;
  onSubmitClaim: (
    item: LostFoundItem,
    claim: Omit<ClaimRequest, 'id' | 'timestamp'>
  ) => Promise<void>;
  onSendFoundAlert: (
    item: LostFoundItem,
    holdingLocation: string,
    messageText: string,
    contactNote: string
  ) => Promise<void>;
  onSendMessage: (
    item: LostFoundItem,
    senderName: string,
    senderEmail: string,
    messageText: string
  ) => Promise<void>;
  onDecideClaim: (
    claim: ClaimRequest,
    decision: 'approved' | 'declined',
    item: LostFoundItem
  ) => Promise<void>;
  onOpenFlyer: (item: LostFoundItem) => void;
  onLaunchMatcher?: (item: LostFoundItem) => void;
  onNotify: (message: string, type?: 'success' | 'info' | 'error') => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  initialTab = 'details',
  isOpen,
  onClose,
  currentUser,
  onSignIn,
  claimsForItem,
  onToggleStatus,
  onDelete,
  onSubmitClaim,
  onSendFoundAlert,
  onSendMessage,
  onDecideClaim,
  onOpenFlyer,
  onLaunchMatcher,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<DetailModalTab>(initialTab);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [ownerPrivateContact, setOwnerPrivateContact] = useState<ItemPrivateContact | null>(null);

  // "I Found This" alert state
  const [foundHoldingLocation, setFoundHoldingLocation] = useState('');
  const [foundContactNote, setFoundContactNote] = useState('');
  const [foundMessage, setFoundMessage] = useState('');
  const [foundAlertSent, setFoundAlertSent] = useState(false);

  // Message form state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [messageText, setMessageText] = useState('');
  const [messageSent, setMessageSent] = useState(false);

  // Claim form state
  const [claimantName, setClaimantName] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [claimantPhone, setClaimantPhone] = useState('');
  const [proofDetails, setProofDetails] = useState('');
  const [claimSubmitted, setClaimSubmitted] = useState(false);

  const [isBusy, setIsBusy] = useState(false);

  const isOwner = Boolean(currentUser && item?.ownerId && currentUser.uid === item.ownerId);

  useEffect(() => {
    if (!isOpen || !item) return;

    setActiveTab(initialTab);
    setFoundAlertSent(false);
    setMessageSent(false);
    setClaimSubmitted(false);
    setOwnerPrivateContact(null);

    if (currentUser) {
      if (currentUser.displayName) {
        setSenderName((prev) => prev || currentUser.displayName || '');
        setClaimantName((prev) => prev || currentUser.displayName || '');
      }
      if (currentUser.email) {
        setSenderEmail((prev) => prev || currentUser.email || '');
        setClaimantEmail((prev) => prev || currentUser.email || '');
        setFoundContactNote((prev) => prev || currentUser.email || '');
      }
    }

    if (currentUser && item.ownerId === currentUser.uid && !item.isDemoPreview) {
      fetchOwnerPrivateContact(item.id)
        .then((contact) => {
          if (contact) setOwnerPrivateContact(contact);
        })
        .catch(() => {
          // Handled safely without crashing modal
        });
    }
  }, [isOpen, item?.id, initialTab, currentUser?.uid]);

  if (!isOpen || !item) return null;

  const isReturned = item.status === 'returned';
  const reporterName = item.reporterName || item.contact.name;
  const displayEmail = ownerPrivateContact?.email || item.contact.email;
  const displayPhone = ownerPrivateContact?.phone || item.contact.phone;

  const handleCopyEmail = () => {
    if (!displayEmail) return;
    navigator.clipboard.writeText(displayEmail);
    setCopiedEmail(true);
    onNotify('Email address copied to clipboard!', 'success');
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyPhone = () => {
    if (!displayPhone) return;
    navigator.clipboard.writeText(displayPhone);
    setCopiedPhone(true);
    onNotify('Phone number copied to clipboard!', 'success');
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const ensureSignedIn = async (): Promise<User | null> => {
    if (currentUser) return currentUser;
    const signedInUser = await onSignIn();
    return signedInUser;
  };

  const handleFoundAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (foundHoldingLocation.trim().length < 2 || foundMessage.trim().length < 2) {
      onNotify('Please enter where the item is held and a short message for the owner.', 'error');
      return;
    }

    setIsBusy(true);
    try {
      const user = await ensureSignedIn();
      if (!user) return;

      await onSendFoundAlert(
        item,
        foundHoldingLocation.trim(),
        foundMessage.trim(),
        foundContactNote.trim()
      );
      setFoundAlertSent(true);
      setFoundMessage('');
    } finally {
      setIsBusy(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || messageText.trim().length < 2) {
      onNotify('Please fill in your name, email, and message.', 'error');
      return;
    }

    setIsBusy(true);
    try {
      const user = await ensureSignedIn();
      if (!user) return;

      await onSendMessage(item, senderName.trim(), senderEmail.trim(), messageText.trim());
      setMessageSent(true);
      setMessageText('');
    } finally {
      setIsBusy(false);
    }
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimantName.trim() || !claimantEmail.trim() || proofDetails.trim().length < 3) {
      onNotify('Please provide your details and proof of ownership (at least 3 characters).', 'error');
      return;
    }

    setIsBusy(true);
    try {
      const user = await ensureSignedIn();
      if (!user) return;

      await onSubmitClaim(item, {
        itemId: item.id,
        claimantName: claimantName.trim(),
        claimantEmail: claimantEmail.trim(),
        claimantPhone: claimantPhone.trim(),
        proofDetails: proofDetails.trim(),
      });
      setClaimSubmitted(true);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div
        className="relative bg-[#0d101a] rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-violet-500/30 neumorphic-panel text-slate-100"
        role="dialog"
      >
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-800 bg-[#121626] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 text-xs font-bold uppercase rounded-lg border ${
                isReturned
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30'
                  : item.type === 'lost'
                  ? 'bg-rose-950/60 text-rose-300 border-rose-500/30'
                  : 'bg-cyan-950/60 text-cyan-300 border-cyan-500/30'
              }`}
            >
              {isReturned ? 'Returned to Owner' : item.type === 'lost' ? 'Lost Item' : 'Found Belonging'}
            </span>
            <span className="text-xs text-slate-400">FindIE #{item.id.slice(-6)}</span>
          </div>

          <div className="flex items-center gap-2">
            {onLaunchMatcher && (
              <button
                onClick={() => {
                  onLaunchMatcher(item);
                  onClose();
                }}
                title="Compare this item side-by-side with other reports"
                className="text-xs text-cyan-300 hover:text-white bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-500/40 px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <SplitSquareVertical className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline font-bold">Compare Match</span>
              </button>
            )}

            <button
              onClick={() => onOpenFlyer(item)}
              title="Generate printable campus flyer"
              className="text-xs text-slate-300 hover:text-white bg-[#1a2035] border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print Notice</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="px-6 border-b border-slate-800 bg-[#0a0d17] flex gap-5 overflow-x-auto text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'details'
                ? 'border-violet-500 text-violet-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Item Details
          </button>

          {item.type === 'lost' && !isReturned && !isOwner && (
            <button
              onClick={() => setActiveTab('found_alert')}
              className={`py-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'found_alert'
                  ? 'border-emerald-400 text-emerald-300 font-bold'
                  : 'border-transparent text-emerald-400/80 hover:text-emerald-300'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>I Found This!</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('contact')}
            className={`py-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'contact'
                ? 'border-violet-500 text-violet-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {isOwner ? 'Your Contact Info' : 'Message Reporter'}
          </button>

          {item.type === 'found' && !isReturned && !isOwner && (
            <button
              onClick={() => setActiveTab('claim')}
              className={`py-3 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'claim'
                  ? 'border-cyan-400 text-cyan-300 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Claim Ownership
            </button>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: DETAILS */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Image Banner */}
              <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black/60 border border-slate-800 shadow-xl">
                <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                {item.rewardBounty && (
                  <div className="absolute top-3 right-3 bg-amber-400 text-slate-950 px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md">
                    <Gift className="w-4 h-4" />
                    <span>Reward Offered: {item.rewardBounty}</span>
                  </div>
                )}
              </div>

              {/* Title & Category */}
              <div>
                <div className="flex items-center gap-2 text-xs text-violet-400 font-bold mb-1">
                  <span>{item.category}</span>
                  <span className="text-slate-600">·</span>
                  <span>{item.campusZone}</span>
                </div>
                <h2 className="text-2xl font-black text-white tracking-tight">{item.title}</h2>
              </div>

              {/* Quick "I Found This" Callout for Active Lost Items */}
              {item.type === 'lost' && !isReturned && !isOwner && (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <BellRing className="w-4 h-4" />
                      <span>Spotted or Recovered This Item?</span>
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Send an instant real-time notification to {reporterName} with the pickup location.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('found_alert')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer shrink-0"
                  >
                    Notify Owner Now
                  </button>
                </div>
              )}

              {/* Description */}
              <div className="bg-[#121626] p-4 rounded-xl border border-slate-800">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Item Description &amp; Distinguishing Marks
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Location & Time Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-800 bg-[#0e1220] space-y-1">
                  <div className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-violet-400" />
                    <span>Location {item.type === 'lost' ? 'Lost' : 'Found'}</span>
                  </div>
                  <p className="text-sm font-bold text-white">{item.location}</p>
                  <p className="text-xs text-slate-400">{item.campusZone}</p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-800 bg-[#0e1220] space-y-1">
                  <div className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-cyan-400" />
                    <span>Date &amp; Time</span>
                  </div>
                  <p className="text-sm font-bold text-white">{item.date}</p>
                  <p className="text-xs text-slate-400">
                    {item.time ? `Reported around ${item.time}` : 'Time not specified'}
                  </p>
                </div>
              </div>

              {/* Found Item Special Holding Box */}
              {item.type === 'found' && item.currentHoldingLocation && (
                <div className="p-4 bg-cyan-950/40 rounded-xl border border-cyan-500/30 text-cyan-100 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <span>Current Holding Location</span>
                  </div>
                  <p className="text-sm font-semibold text-white">{item.currentHoldingLocation}</p>
                  {item.verificationQuestion && (
                    <p className="text-xs text-cyan-300 mt-1">
                      <strong>Verification Required:</strong> Finder has set an ownership verification challenge.
                    </p>
                  )}
                </div>
              )}

              {/* Incoming Ownership Claims (Owner Only) */}
              {isOwner && claimsForItem.length > 0 && (
                <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/20 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Incoming Verification Claims ({claimsForItem.length})</span>
                  </h4>

                  <div className="space-y-2.5">
                    {claimsForItem.map((claim) => (
                      <div
                        key={claim.id}
                        className="p-3 rounded-xl bg-[#090b14] border border-slate-800 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-white">{claim.claimantName}</span>
                            <span className="text-slate-400 ml-2">{claim.claimantEmail}</span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              claim.status === 'approved'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : claim.status === 'declined'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {claim.status || 'pending'}
                          </span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{claim.proofDetails}</p>

                        {(!claim.status || claim.status === 'pending') && (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={() => onDecideClaim(claim, 'approved', item)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve &amp; Notify</span>
                            </button>
                            <button
                              onClick={() => onDecideClaim(claim, 'declined', item)}
                              className="px-3 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900/70 text-rose-300 border border-rose-500/30 font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Decline</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Action Banner */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#121626] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Status Management
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isReturned
                      ? 'This item is archived as officially returned to its owner.'
                      : isOwner
                      ? 'Once handed back, mark this listing as returned to archive it.'
                      : `Listed by ${reporterName}. Only the original reporter can archive this item.`}
                  </p>
                </div>

                {isReturned ? (
                  <span className="text-xs px-4 py-2 rounded-xl font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Archived · Returned</span>
                  </span>
                ) : isOwner && !item.isDemoPreview ? (
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          'Mark this item as returned? Returned listings are archived permanently.'
                        )
                      ) {
                        onToggleStatus(item.id, 'returned');
                      }
                    }}
                    className="text-xs px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer bg-emerald-600 text-white hover:bg-emerald-500 shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark as Returned to Owner</span>
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* TAB: I FOUND THIS! NOTIFY OWNER */}
          {activeTab === 'found_alert' && item.type === 'lost' && !isReturned && (
            <div className="space-y-5">
              <div className="p-4 bg-emerald-950/40 rounded-xl border border-emerald-500/30">
                <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-2 mb-1">
                  <BellRing className="w-4 h-4 text-emerald-400" />
                  <span>Alert {reporterName} Immediately</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Your alert is saved directly to {reporterName}&apos;s FindIE cloud inbox so they get notified right away with where to pick up their belonging.
                </p>
              </div>

              {item.isDemoPreview ? (
                <div className="p-5 rounded-xl bg-[#121626] border border-amber-500/30 text-center space-y-2">
                  <p className="text-xs text-amber-300 font-semibold">
                    This is a local preview sample item. Sync demo items to the cloud or post a real report to test live owner notifications!
                  </p>
                </div>
              ) : foundAlertSent ? (
                <div className="p-5 bg-emerald-950/50 rounded-xl border border-emerald-500/40 text-center space-y-2">
                  <CheckCircle2 className="w-9 h-9 text-emerald-400 mx-auto" />
                  <h4 className="text-base font-bold text-white">Owner Notified!</h4>
                  <p className="text-xs text-emerald-300 max-w-md mx-auto">
                    {reporterName} has received a real-time cloud alert that their &quot;{item.title}&quot; was found.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleFoundAlertSubmit} className="space-y-4">
                  {!currentUser && (
                    <div className="p-3 rounded-xl bg-violet-950/50 border border-violet-500/30 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-200">
                        Sign in with Google so the owner knows who found their item.
                      </span>
                      <button
                        type="button"
                        onClick={onSignIn}
                        className="px-3 py-1.5 rounded-lg bg-violet-600 text-white font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Sign In</span>
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Where did you leave or hold the item? <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={250}
                      value={foundHoldingLocation}
                      onChange={(e) => setFoundHoldingLocation(e.target.value)}
                      placeholder="e.g. Turned in at Main Library Circulation Desk, or Keeping safely with me"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-emerald-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Your Contact Note (Email / Phone / Dorm)
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={foundContactNote}
                      onChange={(e) => setFoundContactNote(e.target.value)}
                      placeholder="e.g. Reach me at alex@university.edu or Maple Hall lobby"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Message to Owner <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={foundMessage}
                      onChange={(e) => setFoundMessage(e.target.value)}
                      placeholder={`Hi ${reporterName}, I spotted your "${item.title}"! Here is where you can pick it up...`}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-emerald-400"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 disabled:opacity-60 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <BellRing className="w-4 h-4" />}
                    <span>
                      {isBusy
                        ? 'Sending Alert...'
                        : currentUser
                        ? 'Send Found Notification to Owner'
                        : 'Sign In & Notify Owner'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: CONTACT REPORTER */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl border border-slate-800 bg-[#121626] space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-md">
                    {reporterName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{reporterName}</h3>
                    <p className="text-xs text-slate-400">
                      {item.departmentOrDorm || item.contact.departmentOrDorm || 'University Student'} · Reported{' '}
                      {item.type === 'lost' ? 'Lost' : 'Found'} item
                    </p>
                  </div>
                </div>

                {displayEmail ? (
                  <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#090b14] border border-slate-800">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <Mail className="w-4 h-4 text-violet-400 shrink-0" />
                        <span className="truncate text-slate-200 font-medium">{displayEmail}</span>
                      </div>
                      <button
                        onClick={handleCopyEmail}
                        className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                        title="Copy email address"
                      >
                        {copiedEmail ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>

                    {displayPhone ? (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#090b14] border border-slate-800">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                          <span className="truncate text-slate-200 font-medium">{displayPhone}</span>
                        </div>
                        <button
                          onClick={handleCopyPhone}
                          className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          title="Copy phone number"
                        >
                          {copiedPhone ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center p-2.5 rounded-xl bg-[#090b14] border border-slate-800 text-slate-500">
                        <span>Phone not provided</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="pt-3 border-t border-slate-800 flex items-center gap-2 text-xs text-slate-300">
                    <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>
                      Personal email and phone are protected by FindIE privacy rules. Send a direct cloud alert below to reach {reporterName}.
                    </span>
                  </div>
                )}
              </div>

              {/* Direct In-App Cloud Message */}
              {!isOwner && (
                <div className="border border-slate-800 rounded-xl p-4 sm:p-5 bg-[#121626]">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-1">
                    <Send className="w-4 h-4 text-violet-400" />
                    <span>Send Direct Campus Alert</span>
                  </h4>
                  <p className="text-xs text-slate-400 mb-4">
                    Sends a real-time notification directly to {reporterName}&apos;s FindIE account.
                  </p>

                  {item.isDemoPreview ? (
                    <div className="p-4 rounded-xl bg-[#090b14] border border-amber-500/30 text-xs text-amber-300 text-center">
                      Sync demo items to the cloud or post a real report to send live cloud messages.
                    </div>
                  ) : messageSent ? (
                    <div className="p-4 bg-emerald-950/50 rounded-xl border border-emerald-500/40 text-center space-y-1">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <h5 className="text-sm font-bold text-white">Notification Delivered!</h5>
                      <p className="text-xs text-emerald-300">
                        {reporterName} will see your message immediately in their FindIE notification center.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSendMessage} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">Your Name</label>
                          <input
                            type="text"
                            maxLength={100}
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            placeholder="e.g. Alex Chen"
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-violet-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">Your Email</label>
                          <input
                            type="email"
                            maxLength={150}
                            value={senderEmail}
                            onChange={(e) => setSenderEmail(e.target.value)}
                            placeholder="alex@university.edu"
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-violet-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Message</label>
                        <textarea
                          rows={3}
                          maxLength={1000}
                          value={messageText}
                          onChange={(e) => setMessageText(e.target.value)}
                          placeholder={`Hi ${reporterName}, I have information about "${item.title}". Can we meet at the Student Union or Library?`}
                          className="w-full px-3 py-2 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-violet-400"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isBusy}
                        className="w-full py-2.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                      >
                        {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        <span>{currentUser ? 'Send Campus Alert' : 'Sign In & Send Alert'}</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CLAIM OWNERSHIP */}
          {activeTab === 'claim' && item.type === 'found' && (
            <div className="space-y-5">
              <div className="p-4 bg-cyan-950/40 rounded-xl border border-cyan-500/30">
                <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>Verify That This Item Is Yours</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  To prevent false claims and keep our student community safe, please provide specific proof of ownership.
                </p>

                {item.verificationQuestion && (
                  <div className="mt-3 p-3 bg-[#090b14] rounded-xl border border-cyan-500/30 text-xs">
                    <span className="font-bold text-cyan-300">Finder&apos;s Verification Question:</span>
                    <p className="mt-1 font-medium text-white">{item.verificationQuestion}</p>
                  </div>
                )}
              </div>

              {item.isDemoPreview ? (
                <div className="p-4 rounded-xl bg-[#121626] border border-amber-500/30 text-xs text-amber-300 text-center">
                  Sync demo items to the cloud or post a real report to submit live ownership claims.
                </div>
              ) : claimSubmitted ? (
                <div className="p-5 bg-emerald-950/50 rounded-xl border border-emerald-500/40 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <h4 className="text-base font-bold text-white">Claim Details Received!</h4>
                  <p className="text-xs text-emerald-300 max-w-md mx-auto">
                    Your verification response has been saved and {reporterName} has been notified to review your proof.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleClaimSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Your Full Name</label>
                      <input
                        type="text"
                        maxLength={100}
                        value={claimantName}
                        onChange={(e) => setClaimantName(e.target.value)}
                        placeholder="e.g. Jordan Blake"
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Your Email</label>
                      <input
                        type="email"
                        maxLength={120}
                        value={claimantEmail}
                        onChange={(e) => setClaimantEmail(e.target.value)}
                        placeholder="jordan@university.edu"
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      maxLength={25}
                      value={claimantPhone}
                      onChange={(e) => setClaimantPhone(e.target.value)}
                      placeholder="(555) 123-4567"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Proof of Ownership / Distinct Identifiers
                    </label>
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={proofDetails}
                      onChange={(e) => setProofDetails(e.target.value)}
                      placeholder="Describe hidden details only the owner knows: phone passcode style, engraved serial number, keychain brand, scratches, stickers, or answer the finder's question above."
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#090b14] border border-slate-700 text-white focus:outline-none focus:border-cyan-400"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-60 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                  >
                    {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                    <span>
                      {currentUser ? 'Submit Proof & Request Pickup' : 'Sign In & Submit Proof'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div className="px-6 py-3.5 bg-[#0a0d17] border-t border-slate-800 flex items-center justify-between text-xs">
          {isOwner && !item.isDemoPreview ? (
            <button
              onClick={() => {
                if (window.confirm('Delete this report listing permanently?')) {
                  onDelete(item.id);
                  onClose();
                }
              }}
              className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Listing</span>
            </button>
          ) : (
            <span className="text-slate-500">
              {item.isDemoPreview ? 'Preview Sample Listing' : `Posted by ${reporterName}`}
            </span>
          )}

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import {
  X,
  Bell,
  BellRing,
  CheckCheck,
  Sparkles,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  Trash2,
  MapPin,
  SplitSquareVertical,
  ExternalLink,
  LogIn,
} from 'lucide-react';
import { AppNotification, LostFoundItem } from '../types';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  items: LostFoundItem[];
  isSignedIn: boolean;
  onSignIn: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDeleteNotification: (id: string) => void;
  onViewItem: (item: LostFoundItem) => void;
  onCompareMatch: (itemA: LostFoundItem, itemB?: LostFoundItem | null) => void;
  desktopPermission: NotificationPermission | 'unsupported';
  onRequestDesktopAlerts: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  items,
  isSignedIn,
  onSignIn,
  onMarkRead,
  onMarkAllRead,
  onDeleteNotification,
  onViewItem,
  onCompareMatch,
  desktopPermission,
  onRequestDesktopAlerts,
}) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getTypeMeta = (type: AppNotification['type']) => {
    switch (type) {
      case 'item_found_alert':
        return {
          label: 'Item Found Alert',
          badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
          icon: <BellRing className="w-4 h-4 text-emerald-400" />,
        };
      case 'potential_match':
        return {
          label: 'Smart Match Found',
          badgeClass: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
          icon: <Sparkles className="w-4 h-4 text-cyan-400" />,
        };
      case 'claim_received':
        return {
          label: 'Ownership Claim',
          badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
          icon: <ShieldCheck className="w-4 h-4 text-amber-400" />,
        };
      case 'status_update':
        return {
          label: 'Claim Update',
          badgeClass: 'bg-violet-950/80 text-violet-300 border-violet-500/40',
          icon: <CheckCircle2 className="w-4 h-4 text-violet-400" />,
        };
      default:
        return {
          label: 'Campus Message',
          badgeClass: 'bg-indigo-950/80 text-indigo-300 border-indigo-500/40',
          icon: <MessageSquare className="w-4 h-4 text-indigo-400" />,
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div
        className="relative bg-[#0d101a] rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-cyan-500/30 neumorphic-panel text-slate-100"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-[#121626] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">Real-Time Alerts &amp; Matches</h2>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-black rounded-full bg-rose-600 text-white">
                    {unreadCount} New
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Instant cloud notifications whenever your lost item is spotted, matched, or claimed.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close notifications"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        {isSignedIn && (
          <div className="px-6 py-3 bg-[#0a0d17] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              {desktopPermission === 'default' && (
                <button
                  onClick={onRequestDesktopAlerts}
                  className="px-3 py-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-500/30 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>Enable Browser Push Alerts</span>
                </button>
              )}
              {desktopPermission === 'granted' && (
                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Browser Alerts Enabled</span>
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                onClick={onMarkAllRead}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Mark All Read</span>
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {!isSignedIn ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-violet-950/60 border border-violet-500/30 text-violet-300 flex items-center justify-center mx-auto">
                <Bell className="w-7 h-7" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h3 className="text-base font-bold text-white">Sign In to Receive Live Alerts</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Connect your Google account so FindIE can securely save your reports and notify you immediately whenever someone finds your lost item.
                </p>
              </div>
              <button
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-lg cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In with Google</span>
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#121626] border border-white/10 text-slate-500 flex items-center justify-center mx-auto">
                <Bell className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white">No notifications yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                When another student finds your lost item, submits a matching found report, or messages you, alerts appear here in real time.
              </p>
            </div>
          ) : (
            notifications.map((notif) => {
              const meta = getTypeMeta(notif.type);
              const targetItem = items.find((i) => i.id === notif.itemId);
              const relatedItem = notif.relatedItemId
                ? items.find((i) => i.id === notif.relatedItemId)
                : null;

              return (
                <div
                  key={notif.id}
                  className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                    notif.read
                      ? 'bg-[#0a0d17] border-slate-800/80 opacity-80'
                      : 'bg-[#12172b] border-cyan-500/40 shadow-lg shadow-cyan-950/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {meta.icon}
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      {typeof notif.matchScore === 'number' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {notif.matchScore}% Match
                        </span>
                      )}
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {new Date(notif.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white">{notif.title}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{notif.message}</p>
                  </div>

                  {(notif.holdingLocation || notif.senderContactNote) && (
                    <div className="bg-[#090b14] p-2.5 rounded-xl border border-slate-800 text-xs space-y-1">
                      {notif.holdingLocation && (
                        <div className="flex items-center gap-1.5 text-cyan-300">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            <strong>Holding / Meetup Location:</strong> {notif.holdingLocation}
                          </span>
                        </div>
                      )}
                      {notif.senderContactNote && (
                        <div className="text-slate-300">
                          <strong>Sender Contact:</strong> {notif.senderContactNote}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {targetItem && (
                        <button
                          onClick={() => {
                            if (!notif.read) onMarkRead(notif.id);
                            onViewItem(targetItem);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View Item</span>
                        </button>
                      )}

                      {relatedItem && targetItem && (
                        <button
                          onClick={() => {
                            if (!notif.read) onMarkRead(notif.id);
                            onCompareMatch(targetItem, relatedItem);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-cyan-950/70 hover:bg-cyan-900/70 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <SplitSquareVertical className="w-3.5 h-3.5" />
                          <span>Compare in 3D Matcher</span>
                        </button>
                      )}

                      {!notif.read && (
                        <button
                          onClick={() => onMarkRead(notif.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => onDeleteNotification(notif.id)}
                      title="Dismiss notification"
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800/70 transition-colors cursor-pointer"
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
    </div>
  );
};

import React from 'react';
import {
  MapPin,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Gift,
  ShieldCheck,
  SplitSquareVertical,
  BellRing,
} from 'lucide-react';
import { LostFoundItem } from '../types';
import { Card3D } from './Card3D';

interface ItemCardProps {
  item: LostFoundItem;
  currentUserId?: string;
  onViewDetails: (item: LostFoundItem) => void;
  onNotifyFound?: (item: LostFoundItem) => void;
  onQuickToggleReturned: (itemId: string, newStatus: LostFoundItem['status']) => void;
  onLaunchMatcher?: (item: LostFoundItem) => void;
  onGenerateFlyer?: (item: LostFoundItem) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  currentUserId,
  onViewDetails,
  onNotifyFound,
  onQuickToggleReturned,
  onLaunchMatcher,
}) => {
  const isReturned = item.status === 'returned';
  const isClaimed = item.status === 'claimed';
  const isLost = item.type === 'lost';
  const isOwner = Boolean(currentUserId && item.ownerId && currentUserId === item.ownerId);

  const glowType = isReturned ? 'mint' : isLost ? 'rose' : 'cyan';

  return (
    <Card3D glowColor={glowType} depth={10} className="h-full">
      <div className="neumorphic-card rounded-2xl border border-white/10 hover:border-white/20 overflow-hidden flex flex-col justify-between h-full group">
        <div>
          {/* Card Image Banner */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/50">
            <img
              src={item.imageUrl}
              alt={item.title}
              loading="lazy"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80';
              }}
            />

            {/* Gradient overlay for depth */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e121f] via-transparent to-black/30 pointer-events-none" />

            {/* Type Badge (LOST / FOUND / RETURNED / CLAIMED) */}
            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
              {isReturned ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black tracking-wide rounded-lg bg-emerald-500/90 text-white shadow-lg shadow-emerald-950/60 border border-emerald-400/40">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Returned</span>
                </span>
              ) : isClaimed ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black tracking-wide rounded-lg bg-amber-500/90 text-slate-950 shadow-lg border border-amber-300/40">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Claimed</span>
                </span>
              ) : isLost ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black tracking-wide rounded-lg bg-rose-600/90 text-white shadow-lg shadow-rose-950/60 border border-rose-400/40">
                  <span>LOST</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black tracking-wide rounded-lg bg-cyan-600/90 text-white shadow-lg shadow-cyan-950/60 border border-cyan-400/40">
                  <span>FOUND</span>
                </span>
              )}

              {/* Reward Tag */}
              {isLost && item.rewardBounty && !isReturned && (
                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold rounded-lg bg-amber-500/90 text-slate-950 shadow-md border border-amber-300/40">
                  <Gift className="w-3 h-3" />
                  <span>Reward</span>
                </span>
              )}

              {isOwner && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-violet-600/90 text-white border border-violet-300/40 shadow">
                  Your Post
                </span>
              )}
            </div>

            {/* Quick Match Action floating button */}
            {onLaunchMatcher && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onLaunchMatcher(item);
                }}
                title="Compare with other items using Visual Matcher Slider"
                className="absolute top-3 right-3 z-10 p-2 rounded-xl bg-black/60 hover:bg-violet-600 text-cyan-300 hover:text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-md"
              >
                <SplitSquareVertical className="w-4 h-4" />
              </button>
            )}

            {/* Campus Zone Indicator */}
            <div className="absolute bottom-2.5 right-3 z-10 flex items-center gap-1.5">
              {item.isDemoPreview && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-violet-950/80 text-violet-300 border border-violet-500/30">
                  Preview
                </span>
              )}
              <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-md bg-black/70 backdrop-blur-xs text-slate-300 border border-white/10">
                {item.campusZone}
              </span>
            </div>
          </div>

          {/* Card Content */}
          <div className="p-4 sm:p-5 space-y-2.5">
            {/* Metadata line: Category · Date */}
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-bold text-violet-400">{item.category}</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="flex items-center gap-1 tabular-nums">
                <Calendar className="w-3 h-3 text-slate-500" />
                {item.date}
              </span>
            </div>

            {/* Title */}
            <h3
              onClick={() => onViewDetails(item)}
              className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1 cursor-pointer tracking-tight"
              title={item.title}
            >
              {item.title}
            </h3>

            {/* Description snippet */}
            <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{item.description}</p>

            {/* Location details */}
            <div className="flex items-start gap-1.5 text-xs text-slate-400 font-medium pt-1">
              <MapPin className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{item.location}</span>
            </div>

            {/* Holding location / Finder info */}
            {item.type === 'found' && item.currentHoldingLocation && (
              <div className="text-[11px] text-cyan-200 bg-cyan-950/40 p-2 rounded-xl border border-cyan-500/20 flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span className="line-clamp-1">
                  <strong className="text-cyan-300">Holding:</strong> {item.currentHoldingLocation}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Card Action Footer */}
        <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-[#070a15]/75 backdrop-blur-md border-t border-white/10 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-400 truncate max-w-[100px] sm:max-w-[115px]">
            By {item.reporterName || item.contact.name}
          </span>

          <div className="flex items-center gap-1.5">
            {isReturned ? (
              <span className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-950/50 text-emerald-300 border border-emerald-500/30 font-semibold">
                Archived
              </span>
            ) : isOwner && !item.isDemoPreview ? (
              <button
                onClick={() => onQuickToggleReturned(item.id, 'returned')}
                title="Mark as returned to owner"
                className="text-xs px-2.5 py-1.5 rounded-lg border font-semibold transition-all cursor-pointer bg-emerald-950/40 text-emerald-300 border-emerald-500/30 hover:bg-emerald-900/50"
              >
                Mark Returned
              </button>
            ) : isLost && onNotifyFound ? (
              <button
                onClick={() => onNotifyFound(item)}
                title="Notify the owner that you found this item"
                className="text-xs px-2.5 py-1.5 rounded-lg border font-bold transition-all cursor-pointer bg-emerald-600/90 hover:bg-emerald-500 text-white border-emerald-400/40 flex items-center gap-1 shadow-sm"
              >
                <BellRing className="w-3 h-3" />
                <span>I Found This</span>
              </button>
            ) : null}

            {/* View Details */}
            <button
              onClick={() => onViewDetails(item)}
              className="text-xs px-3 py-1.5 rounded-lg font-bold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white transition-all shadow-md shadow-violet-950/50 border border-violet-400/30 flex items-center gap-1 cursor-pointer"
            >
              <span>Details</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </Card3D>
  );
};

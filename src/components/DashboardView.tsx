import React from 'react';
import {
  CheckCircle2,
  MapPin,
  ExternalLink,
  Trash2,
  Layers,
  SplitSquareVertical,
  Bell,
} from 'lucide-react';
import { LostFoundItem } from '../types';
import { Card3D } from './Card3D';

interface DashboardViewProps {
  items: LostFoundItem[];
  currentUserId?: string;
  unreadNotificationsCount: number;
  onOpenNotifications: () => void;
  onViewItem: (item: LostFoundItem) => void;
  onToggleStatus: (itemId: string, status: LostFoundItem['status']) => void;
  onDeleteItem: (itemId: string) => void;
  onOpenReport: (type: 'lost' | 'found') => void;
  onLaunchMatcher?: (item: LostFoundItem) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  items,
  currentUserId,
  unreadNotificationsCount,
  onOpenNotifications,
  onViewItem,
  onToggleStatus,
  onDeleteItem,
  onOpenReport,
  onLaunchMatcher,
}) => {
  const totalCount = items.length;
  const lostCount = items.filter((it) => it.type === 'lost' && it.status !== 'returned').length;
  const foundCount = items.filter((it) => it.type === 'found' && it.status !== 'returned').length;
  const returnedCount = items.filter((it) => it.status === 'returned').length;
  const recoveryRate = totalCount > 0 ? Math.round((returnedCount / totalCount) * 100) : 0;

  // Category counts
  const categoryCounts: { [cat: string]: number } = {};
  items.forEach((item) => {
    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
  });

  const sortedCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Zone counts
  const zoneCounts: { [zone: string]: number } = {};
  items.forEach((item) => {
    zoneCounts[item.campusZone] = (zoneCounts[item.campusZone] || 0) + 1;
  });

  const sortedZones = Object.entries(zoneCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-950/60 border border-violet-400/30 text-violet-300 text-xs font-semibold mb-2">
            <span>FindIE Campus Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Campus Lost &amp; Found 3D Analytics
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time community metrics, recovery rates, and recent report activity across all university zones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenNotifications}
            className="px-3.5 py-2 text-xs font-bold text-amber-300 bg-amber-950/50 border border-amber-500/30 rounded-xl hover:bg-amber-900/50 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Alerts ({unreadNotificationsCount})</span>
          </button>
          <button
            onClick={() => onOpenReport('lost')}
            className="px-3.5 py-2 text-xs font-bold text-rose-300 bg-rose-950/60 border border-rose-500/30 rounded-xl hover:bg-rose-900/60 transition-colors cursor-pointer"
          >
            + Report Lost
          </button>
          <button
            onClick={() => onOpenReport('found')}
            className="px-3.5 py-2 text-xs font-bold text-cyan-300 bg-cyan-950/60 border border-cyan-500/30 rounded-xl hover:bg-cyan-900/60 transition-colors cursor-pointer"
          >
            + Report Found
          </button>
        </div>
      </div>

      {/* KPI Cards in 3D Neumorphic Style */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 perspective-1000">
        <Card3D glowColor="violet" depth={6}>
          <div className="neumorphic-panel p-5 rounded-2xl border border-white/10 h-full">
            <div className="text-xs font-semibold text-slate-400">Total Items Tracked</div>
            <div className="text-3xl font-black text-white mt-2 tabular-nums">{totalCount}</div>
            <div className="text-xs text-violet-400 font-semibold mt-1">Campus-wide database</div>
          </div>
        </Card3D>

        <Card3D glowColor="rose" depth={6}>
          <div className="neumorphic-panel p-5 rounded-2xl border border-white/10 h-full">
            <div className="text-xs font-semibold text-slate-400">Active Lost Inquiries</div>
            <div className="text-3xl font-black text-rose-400 mt-2 tabular-nums">{lostCount}</div>
            <div className="text-xs text-slate-400 mt-1">Awaiting discovery</div>
          </div>
        </Card3D>

        <Card3D glowColor="cyan" depth={6}>
          <div className="neumorphic-panel p-5 rounded-2xl border border-white/10 h-full">
            <div className="text-xs font-semibold text-slate-400">Active Found Items</div>
            <div className="text-3xl font-black text-cyan-400 mt-2 tabular-nums">{foundCount}</div>
            <div className="text-xs text-slate-400 mt-1">Waiting in safe custody</div>
          </div>
        </Card3D>

        <Card3D glowColor="mint" depth={6}>
          <div className="neumorphic-panel p-5 rounded-2xl border border-white/10 h-full">
            <div className="text-xs font-semibold text-slate-400">Recovery Success Rate</div>
            <div className="text-3xl font-black text-emerald-400 mt-2 tabular-nums">{recoveryRate}%</div>
            <div className="text-xs text-emerald-400 font-semibold mt-1 tabular-nums">{returnedCount} items reunited</div>
          </div>
        </Card3D>
      </div>

      {/* Analytics Visual Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Commonly Reported Categories */}
        <div className="neumorphic-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-violet-400" />
              <span>Top Categories</span>
            </h3>
            <span className="text-xs text-slate-400">By frequency</span>
          </div>

          <div className="space-y-3 pt-2">
            {sortedCategories.map(([category, count]) => {
              const percentage = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
              return (
                <div key={category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{category}</span>
                    <span className="text-slate-400">
                      {count} items ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#090b14] rounded-full overflow-hidden border border-white/5">
                    <div
                      className="h-full bg-gradient-to-r from-violet-600 to-cyan-500 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* High-Traffic Campus Zones */}
        <div className="neumorphic-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-cyan-400" />
              <span>Campus Zone Distribution</span>
            </h3>
            <span className="text-xs text-slate-400">Locations</span>
          </div>

          <div className="space-y-3 pt-2">
            {sortedZones.map(([zone, count]) => {
              const percentage = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
              return (
                <div key={zone} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{zone}</span>
                    <span className="text-slate-400">{count} reports</span>
                  </div>
                  <div className="w-full h-2 bg-[#090b14] rounded-full overflow-hidden border border-white/5">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Reports Management Table */}
      <div className="neumorphic-panel rounded-2xl border border-white/10 overflow-hidden shadow-xl">
        <div className="p-6 border-b border-white/10 bg-[#070a15]/75 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white">Recent Campus Reports Management</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Review recent submissions, update your own return statuses, or inspect proof details.
            </p>
          </div>
          <span className="text-xs font-bold text-cyan-300 bg-cyan-950/60 px-3 py-1 rounded-xl border border-cyan-500/30 self-start sm:self-auto tabular-nums">
            {items.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#090b14] border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Item Details</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Date &amp; Location</th>
                <th className="py-3 px-4">Reporter</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {items.slice(0, 12).map((item) => {
                const isReturned = item.status === 'returned';
                const isOwner = Boolean(currentUserId && item.ownerId === currentUserId);
                return (
                  <tr key={item.id} className="hover:bg-[#121626]/60 transition-colors">
                    {/* Item */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-10 h-10 rounded-xl object-cover bg-black shrink-0 border border-slate-700"
                        />
                        <div className="min-w-0 max-w-[200px]">
                          <button
                            onClick={() => onViewItem(item)}
                            className="font-bold text-white hover:text-cyan-300 truncate block text-left transition-colors cursor-pointer"
                          >
                            {item.title}
                          </button>
                          <span className="text-slate-400 text-[11px] block">{item.category}</span>
                        </div>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`font-black px-2 py-0.5 rounded-lg text-[11px] ${
                          item.type === 'lost'
                            ? 'bg-rose-950/60 text-rose-300 border border-rose-500/40'
                            : 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/40'
                        }`}
                      >
                        {item.type.toUpperCase()}
                      </span>
                    </td>

                    {/* Location */}
                    <td className="py-3.5 px-4 text-slate-300">
                      <div className="font-semibold text-white">{item.date}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[180px]">{item.location}</div>
                    </td>

                    {/* Contact */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">
                        {item.reporterName || item.contact.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.contact.email || 'In-app Alert Enabled'}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-bold text-[11px] px-2 py-0.5 rounded-lg ${
                          isReturned
                            ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                            : item.status === 'claimed'
                            ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/40'
                            : 'bg-amber-950/60 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {isReturned ? 'Returned' : item.status === 'claimed' ? 'Claimed' : 'Active'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {onLaunchMatcher && (
                          <button
                            onClick={() => onLaunchMatcher(item)}
                            title="Compare in Visual Matcher"
                            className="p-1.5 text-cyan-400 hover:text-white hover:bg-cyan-950/50 rounded-lg cursor-pointer"
                          >
                            <SplitSquareVertical className="w-4 h-4" />
                          </button>
                        )}
                        {isOwner && !isReturned && !item.isDemoPreview && (
                          <button
                            onClick={() => {
                              if (window.confirm('Mark this item as returned and archive it?')) {
                                onToggleStatus(item.id, 'returned');
                              }
                            }}
                            title="Mark as Returned"
                            className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onViewItem(item)}
                          title="View Details"
                          className="p-1.5 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 rounded-lg cursor-pointer"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        {isOwner && !item.isDemoPreview && (
                          <button
                            onClick={() => {
                              if (window.confirm('Delete this record?')) {
                                onDeleteItem(item.id);
                              }
                            }}
                            title="Delete Listing"
                            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

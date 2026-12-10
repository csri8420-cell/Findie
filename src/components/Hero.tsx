import React, { useState } from 'react';
import {
  Search,
  PlusCircle,
  Eye,
  ShieldCheck,
  CheckCircle2,
  SplitSquareVertical,
  Zap,
  Layers,
} from 'lucide-react';
import { Card3D } from './Card3D';

interface HeroProps {
  onReportLost: () => void;
  onReportFound: () => void;
  onBrowse: () => void;
  onOpenMatcher: () => void;
  onQuickSearch: (query: string) => void;
  stats: {
    totalReported: number;
    foundCount: number;
    returnedCount: number;
    activeLostCount: number;
  };
}

export const Hero: React.FC<HeroProps> = ({
  onReportLost,
  onReportFound,
  onBrowse,
  onOpenMatcher,
  onQuickSearch,
  stats,
}) => {
  const [searchInput, setSearchInput] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onQuickSearch(searchInput.trim());
    } else {
      onBrowse();
    }
  };

  return (
    <div className="relative overflow-hidden border-b border-white/10 pt-10 pb-16 md:pt-16 md:pb-24">
      {/* 3D Aurora Mesh Ambient Orbs */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-12 left-1/5 w-[440px] h-[440px] rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute top-24 right-1/5 w-[420px] h-[420px] rounded-full bg-cyan-500/18 blur-3xl" />
        <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[640px] h-64 rounded-full bg-emerald-500/14 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Heading, Value Proposition & Actions */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            {/* Aurora Kicker */}
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 tracking-wide">
              <span className="h-px w-6 bg-gradient-to-r from-violet-400 to-cyan-400" />
              <span>Next-Gen 3D Campus Lost &amp; Found · FindIE</span>
            </div>

            {/* Required Heading: "Lost Something? Let's Find It!" */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08]">
              Lost Something? <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-cyan-300 to-emerald-300">
                Let&apos;s Find It!
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
              FindIE powers university campuses with interactive 3D belonging matching, side-by-side optical comparison, and real-time owner alerts across every campus zone.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                onClick={onReportLost}
                className="w-full sm:w-auto px-6 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 rounded-xl hover:from-rose-500 hover:to-pink-500 active:scale-98 transition-all shadow-lg shadow-rose-950/50 border border-rose-400/35 flex items-center justify-center gap-2 cursor-pointer group whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                <span>Report Lost Item</span>
              </button>

              <button
                onClick={onReportFound}
                className="w-full sm:w-auto px-6 py-3.5 text-sm font-bold text-emerald-200 bg-emerald-950/55 backdrop-blur-md border border-emerald-400/40 rounded-xl hover:bg-emerald-900/60 active:scale-98 transition-all shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Report Found Item</span>
              </button>

              <button
                onClick={onBrowse}
                className="w-full sm:w-auto px-6 py-3.5 text-sm font-bold text-slate-100 bg-white/8 backdrop-blur-md border border-white/15 rounded-xl hover:bg-white/15 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md whitespace-nowrap shrink-0"
              >
                <Eye className="w-4 h-4 text-cyan-300" />
                <span>Browse Items</span>
              </button>
            </div>

            {/* Quick Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-xl mx-auto lg:mx-0 relative flex items-center pt-2"
            >
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by item name (e.g. AirPods, ID card, Hydro Flask, Keys)..."
                  className="w-full pl-11 pr-24 py-3.5 bg-[#0a0e1a]/85 backdrop-blur-md rounded-xl border border-violet-400/30 text-white placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 shadow-inner"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white rounded-lg text-xs font-bold tracking-wide transition-all shadow-sm cursor-pointer"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Trust highlights */}
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Verified Campus Handover Zones</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span>Instant Match Alerts</span>
              </span>
            </div>
          </div>

          {/* Right Column: 3D Interactive Tilt Showcase Card */}
          <div className="lg:col-span-5 flex justify-center perspective-1000">
            <Card3D glowColor="cyan" className="w-full max-w-md">
              <div className="neumorphic-panel rounded-2xl p-5 border border-white/15 space-y-4">
                {/* 3D Visual Matcher Promo Header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Live 3D Match Preview
                  </span>
                  <button
                    onClick={onOpenMatcher}
                    className="text-[11px] font-bold text-violet-300 hover:text-cyan-300 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Launch Matcher</span>
                    <SplitSquareVertical className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Side-by-Side Mini Preview */}
                <div
                  onClick={onOpenMatcher}
                  className="relative aspect-[16/10] rounded-xl overflow-hidden cursor-pointer group border border-violet-400/35 shadow-lg"
                >
                  <div className="grid grid-cols-2 h-full w-full">
                    <div className="relative h-full overflow-hidden border-r border-cyan-400/50">
                      <img
                        src="https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&q=80"
                        alt="Lost AirPods"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 left-2 bg-rose-600/90 text-[10px] font-extrabold px-1.5 py-0.5 rounded text-white shadow-xs">
                        LOST
                      </div>
                    </div>
                    <div className="relative h-full overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
                        alt="Found Headphones"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 right-2 bg-cyan-600/90 text-[10px] font-extrabold px-1.5 py-0.5 rounded text-white shadow-xs">
                        FOUND
                      </div>
                    </div>
                  </div>

                  {/* Central interactive slider bar indicator */}
                  <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-0.5 bg-cyan-400 shadow-md shadow-cyan-400 flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-[#0a0d17] border border-cyan-400 text-cyan-300 flex items-center justify-center text-[10px] font-black">
                      VS
                    </div>
                  </div>

                  <div className="absolute bottom-2 inset-x-2 bg-black/75 backdrop-blur-md p-2 rounded-lg text-center text-xs font-semibold text-slate-100 border border-white/15 group-hover:bg-violet-950/80 transition-colors">
                    Click to launch Side-by-Side Matcher Slider
                  </div>
                </div>

                {/* Fast Action Footer */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Real-time cloud sync</span>
                  </div>
                  <span className="text-emerald-300 font-bold tabular-nums">
                    {stats.totalReported} Campus Listings
                  </span>
                </div>
              </div>
            </Card3D>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { 
  Search, 
  RotateCcw, 
  X,
  SlidersHorizontal
} from 'lucide-react';
import { FilterOptions } from '../types';
import { CATEGORIES, CAMPUS_ZONES } from '../data/sampleData';

interface FilterBarProps {
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  totalResultsCount: number;
  onResetFilters: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  setFilters,
  totalResultsCount,
  onResetFilters
}) => {
  const hasActiveFilters = 
    Boolean(filters.searchQuery) || 
    filters.type !== 'all' || 
    Boolean(filters.category) || 
    Boolean(filters.campusZone) || 
    filters.status !== 'all';

  return (
    <div className="neumorphic-panel rounded-2xl border border-white/10 p-4 sm:p-5 space-y-4 shadow-xl">
      {/* Top Row: Search Input & Type Tabs */}
      <div className="flex flex-col lg:flex-row gap-3">
        {/* Search by Name / Keyword */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
            placeholder="Search items by name, model, color, or description..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#090b14] border border-slate-700/80 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400 transition-colors shadow-inner"
          />
          {filters.searchQuery && (
            <button
              onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-white rounded-full"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Type Segmented Buttons (All / Lost / Found) */}
        <div className="flex p-1 bg-[#0a0d17] rounded-xl shrink-0 self-start sm:self-auto border border-white/5">
          <button
            onClick={() => setFilters((prev) => ({ ...prev, type: 'all' }))}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              filters.type === 'all'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Items
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, type: 'lost' }))}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              filters.type === 'lost'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-rose-400'
            }`}
          >
            Lost
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, type: 'found' }))}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              filters.type === 'found'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-cyan-400'
            }`}
          >
            Found
          </button>
        </div>
      </div>

      {/* Second Row: Detailed Dropdown Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
        
        {/* Category Filter */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#0a0d17] border border-slate-700/80 text-slate-200 focus:outline-none focus:border-violet-400 cursor-pointer shadow-inner"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Location / Campus Zone */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Campus Zone
          </label>
          <select
            value={filters.campusZone}
            onChange={(e) => setFilters((prev) => ({ ...prev, campusZone: e.target.value }))}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#0a0d17] border border-slate-700/80 text-slate-200 focus:outline-none focus:border-violet-400 cursor-pointer shadow-inner"
          >
            <option value="">All Campus Zones</option>
            {CAMPUS_ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value as FilterOptions['status'] }))}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#0a0d17] border border-slate-700/80 text-slate-200 focus:outline-none focus:border-violet-400 cursor-pointer shadow-inner"
          >
            <option value="all">Active &amp; Returned</option>
            <option value="active">Active Only</option>
            <option value="returned">Reunited / Returned</option>
          </select>
        </div>

        {/* Sort Order */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Sort Order
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value as FilterOptions['sortBy'] }))}
            className="w-full px-3 py-2 text-xs rounded-xl bg-[#0a0d17] border border-slate-700/80 text-slate-200 focus:outline-none focus:border-violet-400 cursor-pointer shadow-inner"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

      </div>

      {/* Filter Stats & Reset */}
      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span>
            Found <strong className="text-cyan-300 font-bold">{totalResultsCount}</strong> listing{totalResultsCount === 1 ? '' : 's'}
          </span>
          {hasActiveFilters && (
            <span className="text-violet-400 font-medium">
              (Filtered)
            </span>
          )}
        </div>

        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1 font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>
    </div>
  );
};

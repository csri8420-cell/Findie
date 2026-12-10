import React from 'react';
import {
  FileText,
  SearchCheck,
  CheckCircle,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import { Card3D } from './Card3D';

interface StatsBannerProps {
  totalReported: number;
  foundCount: number;
  returnedCount: number;
  activeLostCount: number;
  onFilterByStatus?: (type: 'all' | 'lost' | 'found' | 'returned') => void;
}

export const StatsBanner: React.FC<StatsBannerProps> = ({
  totalReported,
  foundCount,
  returnedCount,
  activeLostCount,
  onFilterByStatus,
}) => {
  const recoveryRate =
    totalReported > 0 ? Math.round((returnedCount / totalReported) * 100) : 0;

  const statCards = [
    {
      label: 'Reported Items',
      value: totalReported,
      subtext: 'Campus cloud total',
      icon: FileText,
      color: 'text-violet-300',
      glowColor: 'violet' as const,
      type: 'all' as const,
    },
    {
      label: 'Active Lost Items',
      value: activeLostCount,
      subtext: 'Awaiting discovery',
      icon: TrendingUp,
      color: 'text-rose-300',
      glowColor: 'rose' as const,
      type: 'lost' as const,
    },
    {
      label: 'Belongings Found',
      value: foundCount,
      subtext: 'Ready for verification',
      icon: SearchCheck,
      color: 'text-cyan-300',
      glowColor: 'cyan' as const,
      type: 'found' as const,
    },
    {
      label: 'Reunited & Returned',
      value: returnedCount,
      subtext: `${recoveryRate}% campus recovery rate`,
      icon: CheckCircle,
      color: 'text-emerald-300',
      glowColor: 'mint' as const,
      type: 'returned' as const,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 perspective-1000">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card3D
              key={card.label}
              glowColor={card.glowColor}
              depth={8}
              className="cursor-pointer"
            >
              <div
                onClick={() => onFilterByStatus?.(card.type)}
                className="neumorphic-panel rounded-2xl p-4 sm:p-5 border border-white/12 hover:border-cyan-400/45 transition-all duration-200 flex flex-col justify-between h-full group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-slate-200">
                    {card.label}
                  </span>
                  <div className={`p-2 rounded-xl bg-white/5 border border-white/10 ${card.color}`}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                </div>

                <div className="mt-4">
                  <div className="tabular-nums text-2xl sm:text-3xl font-black text-white tracking-tight group-hover:text-cyan-300 transition-colors">
                    {card.value}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                    <span className="tabular-nums">{card.subtext}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400 shrink-0" />
                  </div>
                </div>
              </div>
            </Card3D>
          );
        })}
      </div>
    </div>
  );
};

import React from 'react';
import { X, Printer, Download, Share2, Compass, AlertTriangle, Phone, Mail, MapPin, Calendar } from 'lucide-react';
import { LostFoundItem } from '../types';

interface CampusFlyerModalProps {
  item: LostFoundItem;
  isOpen: boolean;
  onClose: () => void;
  onShareSuccess: () => void;
}

export const CampusFlyerModal: React.FC<CampusFlyerModalProps> = ({
  item,
  isOpen,
  onClose,
  onShareSuccess
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    onShareSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white">
      <div 
        className="relative bg-white rounded-2xl shadow-2xl max-w-xl w-full flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200 print:border-none print:shadow-none print:max-w-none"
        role="dialog"
      >
        {/* Action bar (hidden in print) */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-semibold">Campus Lost &amp; Found Notice</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Copy Link</span>
            </button>
            <button
              onClick={handlePrint}
              className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Flyer</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              aria-label="Close flyer modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* The Printable Flyer Canvas */}
        <div className="p-8 bg-white border-8 border-slate-900 text-slate-900 flex flex-col items-center text-center">
          
          {/* Header Banner */}
          <div className="w-full bg-slate-900 text-white py-3 px-4 rounded-md mb-6">
            <div className="text-3xl sm:text-4xl font-black uppercase tracking-wider">
              {item.type === 'lost' ? 'LOST ON CAMPUS' : 'FOUND ON CAMPUS'}
            </div>
            <p className="text-xs tracking-widest text-blue-300 font-semibold uppercase mt-0.5">
              University Campus Lost &amp; Found Bulletin
            </p>
          </div>

          {/* Item Image */}
          <div className="w-full max-w-sm aspect-[4/3] rounded-lg overflow-hidden border-2 border-slate-900 mb-5 bg-slate-100 shadow-xs">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {item.title}
          </h1>

          {/* Reward Callout if exists */}
          {item.type === 'lost' && item.rewardBounty && (
            <div className="mt-3 px-6 py-2 bg-amber-400 text-slate-950 font-black text-lg sm:text-xl rounded-md border-2 border-slate-900 shadow-sm uppercase tracking-wide">
              REWARD: {item.rewardBounty}
            </div>
          )}

          {/* Description */}
          <p className="mt-4 text-sm sm:text-base text-slate-700 max-w-md font-medium leading-relaxed">
            {item.description}
          </p>

          {/* Location & Date Badge Box */}
          <div className="mt-6 w-full max-w-md bg-slate-50 border border-slate-300 rounded-lg p-3 text-left space-y-1.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
              <span><strong>Date {item.type === 'lost' ? 'Lost' : 'Found'}:</strong> {item.date} {item.time ? `at ${item.time}` : ''}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
              <span><strong>Location:</strong> {item.location} ({item.campusZone})</span>
            </div>
            {item.type === 'found' && item.currentHoldingLocation && (
              <div className="flex items-center gap-2 text-blue-800 font-semibold">
                <AlertTriangle className="w-4 h-4 text-blue-600 shrink-0" />
                <span><strong>Holding:</strong> {item.currentHoldingLocation}</span>
              </div>
            )}
          </div>

          {/* Contact Box */}
          <div className="mt-6 w-full max-w-md border-t-2 border-dashed border-slate-300 pt-4">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
              If seen or found, please immediately contact:
            </p>
            <div className="text-lg font-bold text-slate-900">
              {item.contact.name}
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-4 text-sm font-semibold text-blue-700">
              <span className="flex items-center gap-1">
                <Mail className="w-4 h-4" />
                {item.contact.email || 'Message via FindIE Alert'}
              </span>
              {item.contact.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-4 h-4" />
                  {item.contact.phone}
                </span>
              )}
            </div>
          </div>

          {/* Tear-off Bottom Tabs (College Flyer Tradition) */}
          <div className="mt-8 pt-4 w-full border-t-2 border-slate-900 border-dashed grid grid-cols-4 sm:grid-cols-6 gap-2 text-center">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="border-r border-slate-300 last:border-r-0 py-1 text-[10px] text-slate-700 flex flex-col items-center"
              >
                <span className="font-bold text-slate-900 truncate w-full">FindIE #{item.id.slice(-4)}</span>
                <span className="truncate w-full">
                  {item.contact.phone || (item.contact.email ? item.contact.email.split('@')[0] : 'findie.ai')}
                </span>
              </div>
            ))}
          </div>

          {/* Footer watermark */}
          <div className="mt-6 text-[10px] text-slate-400 flex items-center justify-center gap-1">
            <Compass className="w-3 h-3 text-violet-600" />
            <span>Generated via FindIE · Campus 3D Lost &amp; Found Network</span>
          </div>

        </div>
      </div>
    </div>
  );
};

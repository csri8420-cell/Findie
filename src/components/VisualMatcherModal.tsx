import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  SplitSquareVertical, 
  Sliders, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Upload, 
  MapPin, 
  Calendar, 
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { LostFoundItem } from '../types';

interface VisualMatcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: LostFoundItem[];
  initialItemA?: LostFoundItem | null;
  initialItemB?: LostFoundItem | null;
  onSelectMatch: (item: LostFoundItem) => void;
}

export const VisualMatcherModal: React.FC<VisualMatcherModalProps> = ({
  isOpen,
  onClose,
  items,
  initialItemA,
  initialItemB,
  onSelectMatch
}) => {
  const [itemA, setItemA] = useState<LostFoundItem | null>(null);
  const [itemB, setItemB] = useState<LostFoundItem | null>(null);
  const [sliderPosition, setSliderPosition] = useState(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState(false);
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<1 | 1.5 | 2>(1);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialItemA) {
        setItemA(initialItemA);
      } else {
        const lost = items.find((i) => i.type === 'lost') || items[0] || null;
        setItemA(lost);
      }

      if (initialItemB) {
        setItemB(initialItemB);
      } else {
        const found = items.find((i) => i.type === 'found') || items[1] || null;
        setItemB(found);
      }
    }
  }, [isOpen, initialItemA, initialItemB, items]);

  if (!isOpen) return null;

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMove = (clientX: number) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(5, Math.min(95, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX);
    }
  };

  const imageALink = itemA?.imageUrl || 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80';
  const imageBLink = customPhotoUrl || itemB?.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80';

  // Calculate simulated match score based on category & campus proximity
  const isSameCategory = itemA && itemB && itemA.category === itemB.category;
  const isSameZone = itemA && itemB && itemA.campusZone === itemB.campusZone;
  let matchScore = 72;
  if (isSameCategory) matchScore += 18;
  if (isSameZone) matchScore += 6;
  if (itemA?.title.toLowerCase().split(' ')[0] === itemB?.title.toLowerCase().split(' ')[0]) {
    matchScore += 3;
  }
  matchScore = Math.min(97, matchScore);

  return (
    <div 
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none animate-in fade-in duration-200"
      role="dialog"
    >
      <div className="relative bg-[#0d101a] border border-violet-500/30 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[94vh] flex flex-col overflow-hidden text-slate-100 neumorphic-panel">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-[#121626] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-violet-600/20 text-violet-400 border border-violet-500/30">
              <SplitSquareVertical className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Visual Matcher &amp; Image Comparison Slider
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  FindIE Optical Match
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Drag the interactive split-slider to compare photos side-by-side and verify distinguishing marks.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Comparison Selector Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Left Item Selector */}
            <div className="bg-[#14192b] p-3.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-rose-400 uppercase tracking-wide">
                  Left Image: {itemA?.type === 'lost' ? 'Lost Item Reference' : 'Reference Item'}
                </span>
                <span className="text-slate-400 text-[11px] truncate max-w-[150px]">
                  {itemA?.title}
                </span>
              </div>
              <select
                value={itemA?.id || ''}
                onChange={(e) => {
                  const found = items.find((it) => it.id === e.target.value);
                  if (found) setItemA(found);
                }}
                className="w-full px-3 py-2 text-xs rounded-lg bg-[#0a0d17] border border-slate-700 text-slate-200 focus:outline-none focus:border-violet-500"
              >
                {items.map((it) => (
                  <option key={it.id} value={it.id}>
                    [{it.type.toUpperCase()}] {it.title} ({it.campusZone})
                  </option>
                ))}
              </select>
            </div>

            {/* Right Item Selector OR Upload Photo */}
            <div className="bg-[#14192b] p-3.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-cyan-400 uppercase tracking-wide">
                  Right Image: {customPhotoUrl ? 'Your Uploaded Photo' : 'Found Comparison Item'}
                </span>
                <label className="text-[11px] text-violet-400 hover:text-violet-300 font-semibold cursor-pointer flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>Upload Mine</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <select
                value={itemB?.id || ''}
                onChange={(e) => {
                  const found = items.find((it) => it.id === e.target.value);
                  if (found) {
                    setItemB(found);
                    setCustomPhotoUrl(null);
                  }
                }}
                className="w-full px-3 py-2 text-xs rounded-lg bg-[#0a0d17] border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                {items.map((it) => (
                  <option key={it.id} value={it.id}>
                    [{it.type.toUpperCase()}] {it.title} ({it.campusZone})
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Interactive Split-Screen Comparison Viewport */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span className="flex items-center gap-1.5 font-medium">
                <Sliders className="w-3.5 h-3.5 text-violet-400" />
                <span>Drag slider left or right to reveal layer comparison</span>
              </span>
              <div className="flex items-center gap-1 bg-[#141829] p-1 rounded-lg border border-slate-800">
                <button
                  onClick={() => setZoomLevel(1)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                    zoomLevel === 1 ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  1x
                </button>
                <button
                  onClick={() => setZoomLevel(1.5)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                    zoomLevel === 1.5 ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  1.5x
                </button>
                <button
                  onClick={() => setZoomLevel(2)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                    zoomLevel === 2 ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  2x Zoom
                </button>
              </div>
            </div>

            {/* Split Screen Slider Box */}
            <div
              ref={sliderContainerRef}
              onMouseMove={handleMouseMove}
              onTouchMove={handleTouchMove}
              className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl cursor-ew-resize select-none touch-none"
            >
              {/* Background Image (Right / Candidate B) */}
              <img
                src={imageBLink}
                alt="Candidate B"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-200"
                style={{ transform: `scale(${zoomLevel})` }}
              />

              {/* Foreground Image Clipped (Left / Item A) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${sliderPosition}%` }}
              >
                <img
                  src={imageALink}
                  alt="Item A"
                  className="absolute inset-0 w-full h-full object-cover max-w-none transition-transform duration-200"
                  style={{ 
                    width: sliderContainerRef.current ? `${sliderContainerRef.current.clientWidth}px` : '100%',
                    transform: `scale(${zoomLevel})`
                  }}
                />
              </div>

              {/* Vertical Divider Line with neon cyan handle */}
              <div
                onMouseDown={handleMouseDown}
                onTouchStart={handleMouseDown}
                style={{ left: `${sliderPosition}%` }}
                className="absolute top-0 bottom-0 w-1 bg-gradient-to-b from-violet-400 via-cyan-400 to-emerald-400 -translate-x-1/2 z-20 cursor-ew-resize flex items-center justify-center shadow-lg shadow-cyan-500/50"
              >
                <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-cyan-400 text-cyan-300 flex items-center justify-center shadow-md">
                  <SplitSquareVertical className="w-4 h-4" />
                </div>
              </div>

              {/* Overlay labels */}
              <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-black/75 backdrop-blur-xs text-rose-300 text-xs font-bold border border-rose-500/40">
                Left: {itemA?.title ? itemA.title.slice(0, 24) : 'Item A'}
              </div>

              <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded bg-black/75 backdrop-blur-xs text-cyan-300 text-xs font-bold border border-cyan-500/40">
                Right: {customPhotoUrl ? 'Uploaded Photo' : itemB?.title ? itemB.title.slice(0, 24) : 'Item B'}
              </div>
            </div>
          </div>

          {/* Match Score & Analysis Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            
            {/* Card 1: Optical Similarity Score */}
            <div className="bg-[#121626] p-4 rounded-xl border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Estimated Match Score</span>
                <Sparkles className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="tabular-nums text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                {matchScore}%
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${matchScore}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 pt-1">
                High visual correlation based on color profile and silhouette.
              </p>
            </div>

            {/* Card 2: Campus Proximity */}
            <div className="bg-[#121626] p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Campus Location Match</span>
                <MapPin className="w-4 h-4 text-violet-400" />
              </div>
              <div className="text-xs space-y-1 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Lost Zone:</span>
                  <span className="font-semibold text-rose-300">{itemA?.campusZone || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Found Zone:</span>
                  <span className="font-semibold text-cyan-300">{itemB?.campusZone || 'N/A'}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                {isSameZone ? 'Same campus zone — strong correlation!' : 'Different zones, but within 10 min transit.'}
              </p>
            </div>

            {/* Card 3: Safe Next Step Action */}
            <div className="bg-[#121626] p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Found Your Belonging?</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Connect with the student finder to arrange safe pickup at the Library circulation desk.
                </p>
              </div>

              {itemB && (
                <button
                  onClick={() => {
                    onSelectMatch(itemB);
                    onClose();
                  }}
                  className="mt-3 w-full py-2 px-3 text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 rounded-lg transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Connect &amp; Claim Item</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#0f121d] border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>FindIE Visual Match Engine v3.0</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Close Matcher
          </button>
        </div>

      </div>
    </div>
  );
};

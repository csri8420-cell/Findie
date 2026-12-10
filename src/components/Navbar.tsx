import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Compass,
  PlusCircle,
  Menu,
  X,
  SplitSquareVertical,
  Bell,
  LogIn,
  LogOut,
  CloudUpload,
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'home' | 'lost' | 'found' | 'browse' | 'dashboard' | 'about';
  setActiveTab: (tab: 'home' | 'lost' | 'found' | 'browse' | 'dashboard' | 'about') => void;
  onOpenReportModal: (defaultType?: 'lost' | 'found') => void;
  onOpenMatcher: () => void;
  onOpenNotifications: () => void;
  unreadNotificationsCount: number;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSeedCloudDemo: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenReportModal,
  onOpenMatcher,
  onOpenNotifications,
  unreadNotificationsCount,
  user,
  onSignIn,
  onSignOut,
  onSeedCloudDemo,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'lost', label: 'Lost Items' },
    { id: 'found', label: 'Found Items' },
    { id: 'browse', label: 'Browse & Search' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'about', label: 'About & Safety' },
  ] as const;

  const handleNavClick = (tabId: typeof navLinks[number]['id']) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#070a15]/80 backdrop-blur-xl border-b border-cyan-500/15 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand FindIE with 3D Cyber Emblem */}
          <div
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-violet-600/30 border border-white/25 group-hover:scale-105 group-hover:shadow-cyan-500/30 transition-all duration-300">
              <Compass className="w-6 h-6 stroke-[2.3] group-hover:rotate-45 transition-transform duration-500" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                  Find<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-cyan-300 to-emerald-300">IE</span>
                </span>
                <span className="inline-flex items-center text-[9px] uppercase font-bold tracking-widest text-cyan-300 bg-cyan-950/70 px-1.5 py-0.5 rounded border border-cyan-400/30 shadow-xs">
                  3D
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block tracking-wide">
                Campus Lost &amp; Found 3D Network
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#0d1224]/75 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 shadow-inner">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-white bg-gradient-to-r from-violet-600/85 to-cyan-600/80 shadow-md shadow-violet-900/50 border border-cyan-400/30'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-2">
            {/* Visual Matcher Quick Action */}
            <button
              onClick={onOpenMatcher}
              title="Open Visual Photo Matcher & Comparison Slider"
              className="text-xs text-cyan-300 bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/40 px-2.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all shadow-xs hover:shadow-cyan-500/20 cursor-pointer"
            >
              <SplitSquareVertical className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden xl:inline">Visual Matcher</span>
            </button>

            {/* Real-Time Notifications Bell */}
            <button
              onClick={onOpenNotifications}
              title="Notifications & Found Item Alerts"
              className="relative p-2 rounded-xl bg-[#121626] hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shadow-md border border-[#0a0d17]">
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Google Auth Status */}
            {user ? (
              <div className="flex items-center gap-1.5 bg-[#121626] border border-white/10 rounded-xl px-2 py-1">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-6 h-6 rounded-lg object-cover border border-cyan-500/40"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-lg bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden xl:inline text-[11px] font-semibold text-slate-200 max-w-[90px] truncate">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
                <button
                  onClick={onSignOut}
                  title="Sign Out"
                  className="p-1 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                  aria-label="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onSignIn}
                className="text-xs text-slate-200 hover:text-white bg-[#121626] hover:bg-slate-800 border border-white/15 px-3 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-cyan-400" />
                <span>Sign In</span>
              </button>
            )}

            {/* Primary Report Item Button */}
            <button
              onClick={() => onOpenReportModal('lost')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-98 rounded-xl transition-all shadow-lg shadow-violet-700/30 border border-violet-400/30 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report Item</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={onOpenNotifications}
              className="relative p-2 text-slate-200 bg-[#121626] border border-white/10 rounded-xl sm:hidden"
              title="Alerts"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => onOpenReportModal('lost')}
              className="p-2 text-white bg-violet-600 rounded-xl sm:hidden"
              title="Report an item"
            >
              <PlusCircle className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-900 border border-slate-800"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-cyan-500/15 bg-[#080c18]/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-2 shadow-2xl animate-in slide-in-from-top-2">
          {navLinks.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between ${
                  isActive
                    ? 'text-white bg-violet-600/40 border border-violet-500/30 font-bold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span>{link.label}</span>
                {isActive && <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400" />}
              </button>
            );
          })}

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            {user ? (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#121626] border border-white/10 text-xs">
                <span className="font-semibold text-white truncate">
                  Signed in as {user.displayName || user.email}
                </span>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="text-rose-400 font-bold flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignIn();
                }}
                className="w-full py-2.5 px-4 text-center text-xs font-bold text-white bg-[#14192b] border border-cyan-500/40 rounded-xl flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-cyan-400" />
                <span>Sign In with Google</span>
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenMatcher();
              }}
              className="w-full py-2.5 px-4 text-center text-xs font-bold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-xl flex items-center justify-center gap-2"
            >
              <SplitSquareVertical className="w-4 h-4" />
              <span>Launch Visual Matcher Slider</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenReportModal('lost');
              }}
              className="w-full py-2.5 px-4 text-center text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl shadow-md"
            >
              Report Lost Item
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenReportModal('found');
              }}
              className="w-full py-2.5 px-4 text-center text-xs font-bold text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 rounded-xl"
            >
              Report Found Item
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onSeedCloudDemo();
              }}
              className="w-full py-2 px-3 text-xs text-slate-400 hover:text-slate-200 text-center flex items-center justify-center gap-1.5"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>Sync Demo Items to Cloud</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

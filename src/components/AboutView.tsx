import React, { useState } from 'react';
import {
  ShieldCheck,
  MapPin,
  HelpCircle,
  ChevronDown,
  Sparkles,
  Clock,
  Info,
  CheckCircle2,
  Compass,
  Lock,
  BellRing,
  SplitSquareVertical,
  HeartHandshake,
  Globe,
} from 'lucide-react';
import { Card3D } from './Card3D';

export const AboutView: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does the FindIE 3D Visual Image Matcher work?',
      a: 'FindIE features an interactive side-by-side comparison slider. You can compare a photo of a lost item against candidate found items or upload your own reference image. The drag-slider allows millimeter inspection of scratches, stickers, serials, and contours with up to 2x zoom!',
    },
    {
      q: 'How does proof of ownership work on FindIE?',
      a: 'When someone finds an item, they can set a secret verification question (e.g. "What sticker is on the back?" or "What initials are engraved?"). When you claim the item, your answer is verified by the finder before arranging a safe handover.',
    },
    {
      q: 'Where are the safest locations to meet on campus?',
      a: 'We strongly recommend only exchanging lost and found items at designated Campus Safe Exchange Zones: the University Police Substation, the Student Union Information Desk, or the Circulation Desk at Main Library during staffed daylight hours.',
    },
    {
      q: 'Is FindIE completely free for university students?',
      a: 'Yes, 100% free! FindIE was built for the university community to replace scattered social media stories and paper flyers with a real-time 3D student network.',
    },
    {
      q: 'Can I offer a cash reward or treat for my lost item?',
      a: 'Yes! When reporting a lost item, you can specify an optional student reward (e.g. "$25 reward" or "Boba on me!"). It appears highlighted across the cards, detail modals, and printable campus flyers.',
    },
  ];

  const safeZones = [
    {
      name: 'Main Campus Library Circulation Desk',
      location: '1st Floor Atrium, Central Quad',
      hours: 'Mon-Sun: 8:00 AM – Midnight',
      note: 'Staffed circulation counter with secure storage lockers and security staff presence.',
    },
    {
      name: 'Student Union Information & Welcome Center',
      location: 'Ground Floor, Building 14',
      hours: 'Mon-Fri: 7:30 AM – 10:00 PM',
      note: 'High-traffic, monitored location near main dining hall and central student lounge.',
    },
    {
      name: 'Campus Police & Public Safety Substation',
      location: 'South Campus Gate, Building 400',
      hours: 'Open 24/7 (Always Staffed)',
      note: 'Recommended for high-value electronics (laptops, jewelry, smartphones, wallets).',
    },
    {
      name: 'Athletic & Recreation Pavilion Front Desk',
      location: 'Sports Complex, East Wing',
      hours: 'Mon-Sat: 6:00 AM – 11:00 PM',
      note: 'Best for sports gear, gym bottles, headphones, and athletic apparel.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* 1. PROFESSIONAL ABOUT FINDIE SECTION */}
      <section aria-labelledby="about-findie-heading" className="space-y-6">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-950/60 border border-violet-400/30 text-violet-200 text-xs font-semibold shadow-md backdrop-blur-md">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>Campus Lost &amp; Found Intelligence</span>
          </div>
          <h1
            id="about-findie-heading"
            className="text-3xl sm:text-5xl font-black text-white tracking-tight"
          >
            About FindIE
          </h1>
          <p className="text-slate-200 text-base sm:text-xl font-medium leading-relaxed max-w-2xl mx-auto">
            FindIE is a Lost and Found platform that helps people report lost items and find items that have been discovered.
          </p>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Designed for students, faculty, and campus communities, FindIE provides a centralized digital space to post missing belongings, catalog discovered objects, and verify rightful ownership safely and efficiently.
          </p>
        </div>

        {/* Feature Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="neumorphic-panel p-6 sm:p-8 rounded-2xl border border-white/10 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center font-bold border border-rose-400/30">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white">Report Lost Belongings</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Quickly create a detailed report for any item you have misplaced. Include photos, last-seen location, exact timestamps, category, and private contact details so the community can alert you immediately when spotted.
            </p>
          </div>

          <div className="neumorphic-panel p-6 sm:p-8 rounded-2xl border border-white/10 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold border border-cyan-400/30">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white">Find &amp; Reclaim Discovered Items</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              When good samaritans or campus desks find an item, they log its holding location and set secret verification questions. True owners can search, compare photos, prove ownership, and arrange safe pickup.
            </p>
          </div>
        </div>
      </section>

      {/* 2. CAMPUS MISSION & COMMUNITY TRUST HUB */}
      <section aria-labelledby="trust-hub-heading" className="perspective-1000">
        <Card3D glowColor="cyan" depth={8}>
          <div className="neumorphic-panel rounded-3xl border border-cyan-400/30 p-6 sm:p-10 shadow-2xl relative overflow-hidden">
            {/* Background aurora accent glow */}
            <div className="absolute -right-24 -top-24 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -left-24 -bottom-24 w-72 h-72 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              {/* Trust Hub Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-violet-600 via-cyan-500 to-emerald-500 text-white flex items-center justify-center shadow-lg shadow-cyan-950/50 border border-white/25 shrink-0">
                    <HeartHandshake className="w-8 h-8 sm:w-10 sm:h-10" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Campus Mission &amp; Community Trust Hub</span>
                    </span>
                    <h2
                      id="trust-hub-heading"
                      className="text-2xl sm:text-3xl font-black text-white tracking-tight"
                    >
                      Built for Student Trust &amp; Safe Recovery
                    </h2>
                    <p className="text-sm font-medium text-slate-300 mt-0.5">
                      Privacy-shielded reporting, instant found alerts, and verified campus handover zones.
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-950/60 border border-emerald-400/30 text-xs font-semibold text-emerald-200 self-start sm:self-auto">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Verified Community Network</span>
                </div>
              </div>

              {/* Mission Narrative */}
              <div className="bg-[#080b15]/80 rounded-2xl p-5 sm:p-6 border border-white/10 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  Our Campus Mission
                </div>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
                  FindIE connects students and staff through an intuitive, privacy-first digital lost-and-found hub—combining instant cloud notifications, optical side-by-side comparison, and staffed exchange locations so misplaced essentials return to their rightful owners faster.
                </p>
              </div>

              {/* Trust & Platform Pillars Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                <div className="bg-[#080b15]/80 p-4 rounded-xl border border-white/10 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-cyan-300 font-semibold">
                    <Lock className="w-4 h-4 text-cyan-400" />
                    <span>Privacy-Protected Contacts</span>
                  </div>
                  <p className="text-base font-bold text-white">Isolated Contact Vault</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Personal email and phone numbers remain private while finders reach you via secure in-app alerts.
                  </p>
                </div>

                <div className="bg-[#080b15]/80 p-4 rounded-xl border border-white/10 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                    <BellRing className="w-4 h-4 text-emerald-400" />
                    <span>Real-Time Match Alerts</span>
                  </div>
                  <p className="text-base font-bold text-white">Instant Owner Notification</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Automatic matching and one-click &ldquo;I Found This&rdquo; alerts notify owners the moment an item turns up.
                  </p>
                </div>

                <div className="bg-[#080b15]/80 p-4 rounded-xl border border-white/10 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-violet-300 font-semibold">
                    <SplitSquareVertical className="w-4 h-4 text-violet-400" />
                    <span>Visual Verification</span>
                  </div>
                  <p className="text-base font-bold text-white">3D Optical Matcher</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Inspect scratches, stickers, and serial markings side-by-side with zoom before claiming an item.
                  </p>
                </div>

                <div className="bg-[#080b15]/80 p-4 rounded-xl border border-white/10 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>Proof-of-Ownership</span>
                  </div>
                  <p className="text-base font-bold text-white">Verification Challenges</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Finders review hidden identifier answers and approve verified owners prior to meetup.
                  </p>
                </div>

                <div className="bg-[#080b15]/80 p-4 rounded-xl border border-white/10 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-rose-300 font-semibold">
                    <MapPin className="w-4 h-4 text-rose-400" />
                    <span>Daylight Meetups</span>
                  </div>
                  <p className="text-base font-bold text-white">Staffed Safe Zones</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Recommended handovers at library desks, student union counters, and campus safety offices.
                  </p>
                </div>

                <div className="bg-[#080b15]/80 p-4 rounded-xl border border-white/10 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-cyan-300 font-semibold">
                    <Globe className="w-4 h-4 text-cyan-400" />
                    <span>Campus Accessibility</span>
                  </div>
                  <p className="text-base font-bold text-white">Free Across Every Device</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Synchronized across phones, tablets, and laptops with printable tear-off campus flyers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card3D>
      </section>

      {/* 3 Step Workflow in 3D Neumorphic Cards */}
      <section aria-labelledby="how-it-works-heading" className="space-y-4">
        <h2 id="how-it-works-heading" className="text-xl font-bold text-white tracking-tight">
          How FindIE Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 perspective-1000">
          <Card3D glowColor="violet">
            <div className="neumorphic-panel p-6 rounded-2xl border border-white/10 space-y-3 h-full">
              <div className="w-10 h-10 rounded-xl bg-violet-600/30 text-violet-300 font-bold flex items-center justify-center text-base border border-violet-400/30 shadow-md tabular-nums">
                1
              </div>
              <h3 className="text-lg font-bold text-white">Post with Photo</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Snap a photo or pick a stock preset, specify where you last saw it, and broadcast to the campus community in seconds.
              </p>
            </div>
          </Card3D>

          <Card3D glowColor="cyan">
            <div className="neumorphic-panel p-6 rounded-2xl border border-white/10 space-y-3 h-full">
              <div className="w-10 h-10 rounded-xl bg-cyan-600/30 text-cyan-300 font-bold flex items-center justify-center text-base border border-cyan-400/30 shadow-md tabular-nums">
                2
              </div>
              <h3 className="text-lg font-bold text-white">Compare in 3D</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Use the side-by-side Visual Matcher slider to compare photos, verify identifiers, and answer the secret verification challenge.
              </p>
            </div>
          </Card3D>

          <Card3D glowColor="mint">
            <div className="neumorphic-panel p-6 rounded-2xl border border-white/10 space-y-3 h-full">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/30 text-emerald-300 font-bold flex items-center justify-center text-base border border-emerald-400/30 shadow-md tabular-nums">
                3
              </div>
              <h3 className="text-lg font-bold text-white">Reunite Safely</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Coordinate handover at one of the verified safe campus exchange zones and celebrate a returned item!
              </p>
            </div>
          </Card3D>
        </div>
      </section>

      {/* Safe Exchange Zones */}
      <section aria-labelledby="safe-zones-heading" className="neumorphic-panel rounded-2xl border border-white/10 p-6 sm:p-8 space-y-6">
        <div>
          <h2 id="safe-zones-heading" className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span>Recommended Campus Safe Exchange Zones</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Never meet in isolated areas or off-campus dorm rooms. Always prioritize well-lit, staffed public spots.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {safeZones.map((zone) => (
            <div key={zone.name} className="p-4 rounded-xl border border-white/10 bg-[#080b15]/80 space-y-2">
              <h3 className="text-sm font-bold text-white">{zone.name}</h3>
              <div className="text-xs text-slate-300 flex items-center gap-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                <span>{zone.location}</span>
              </div>
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{zone.hours}</span>
              </div>
              <p className="text-xs text-slate-400 pt-1 border-t border-white/10">{zone.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section aria-labelledby="faq-heading" className="neumorphic-panel rounded-2xl border border-white/10 p-6 sm:p-8 space-y-6">
        <h2 id="faq-heading" className="text-xl font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-violet-400" />
          <span>Frequently Asked Questions</span>
        </h2>

        <div className="divide-y divide-white/10">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div key={faq.q} className="py-4">
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between text-left font-bold text-sm sm:text-base text-white hover:text-cyan-300 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180 text-cyan-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed animate-in fade-in duration-200">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from './firebase';
import {
  signInWithGoogle,
  signOutUser,
  subscribePublicItems,
  subscribeNotifications,
  subscribeUserClaims,
  createItemReport,
  sendFoundAlertNotification,
  sendMessageNotification,
  submitClaimToFirestore,
  updateClaimDecision,
  updateItemStatusInFirestore,
  deleteItemFromFirestore,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotificationFromFirestore,
  seedDemoItemsToCloud,
} from './services/firestoreService';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatsBanner } from './components/StatsBanner';
import { FilterBar } from './components/FilterBar';
import { ItemCard } from './components/ItemCard';
import type { DetailModalTab } from './components/ItemDetailModal';
import { ToastContainer, ToastMessage } from './components/Toast';
import { Card3D } from './components/Card3D';

const ReportModal = lazy(() =>
  import('./components/ReportModal').then((m) => ({ default: m.ReportModal }))
);
const ItemDetailModal = lazy(() =>
  import('./components/ItemDetailModal').then((m) => ({ default: m.ItemDetailModal }))
);
const VisualMatcherModal = lazy(() =>
  import('./components/VisualMatcherModal').then((m) => ({ default: m.VisualMatcherModal }))
);
const CampusFlyerModal = lazy(() =>
  import('./components/CampusFlyerModal').then((m) => ({ default: m.CampusFlyerModal }))
);
const NotificationsModal = lazy(() =>
  import('./components/NotificationsModal').then((m) => ({ default: m.NotificationsModal }))
);
const DashboardView = lazy(() =>
  import('./components/DashboardView').then((m) => ({ default: m.DashboardView }))
);
const AboutView = lazy(() =>
  import('./components/AboutView').then((m) => ({ default: m.AboutView }))
);
import {
  LostFoundItem,
  FilterOptions,
  ItemType,
  ClaimRequest,
  AppNotification,
} from './types';
import { CATEGORIES, SAMPLE_ITEMS } from './data/sampleData';
import {
  Compass,
  PlusCircle,
  Search,
  ArrowRight,
  Inbox,
  SplitSquareVertical,
  Sparkles,
  ShieldCheck,
  Lock,
  KeyRound,
  MapPin,
  Info,
  Globe,
  Users,
  CloudUpload,
  BellRing,
} from 'lucide-react';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<
    'home' | 'lost' | 'found' | 'browse' | 'dashboard' | 'about'
  >('home');

  // Firebase Auth State
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);

  // Cloud Firestore State
  const [cloudItems, setCloudItems] = useState<LostFoundItem[]>([]);
  const [itemsLoaded, setItemsLoaded] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [claims, setClaims] = useState<ClaimRequest[]>([]);

  // Filter state
  const [filters, setFilters] = useState<FilterOptions>({
    searchQuery: '',
    type: 'all',
    category: '',
    campusZone: '',
    status: 'all',
    sortBy: 'newest',
  });

  // Modal controls
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportModalDefaultType, setReportModalDefaultType] = useState<ItemType>('lost');
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<LostFoundItem | null>(null);
  const [detailInitialTab, setDetailInitialTab] = useState<DetailModalTab>('details');
  const [selectedItemForFlyer, setSelectedItemForFlyer] = useState<LostFoundItem | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Visual Matcher Modal state
  const [matcherOpen, setMatcherOpen] = useState(false);
  const [matcherItemA, setMatcherItemA] = useState<LostFoundItem | null>(null);
  const [matcherItemB, setMatcherItemB] = useState<LostFoundItem | null>(null);

  // Desktop Notification Permission
  const [desktopPermission, setDesktopPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => (typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'));

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const seenNotifIdsRef = useRef<Set<string>>(new Set());
  const initialNotifsLoadedRef = useRef(false);

  const addToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Subscribe to Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setNotifications([]);
        setClaims([]);
        seenNotifIdsRef.current.clear();
        initialNotifsLoadedRef.current = false;
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to Public Items from Firestore
  useEffect(() => {
    const unsubscribe = subscribePublicItems((fetchedItems) => {
      setCloudItems(fetchedItems);
      setItemsLoaded(true);
    });
    return unsubscribe;
  }, []);

  // Subscribe to Real-Time Notifications & Claims (strictly gated on authReady + user.uid)
  useEffect(() => {
    const uid = user?.uid;
    if (!authReady || !uid) return;

    const unsubNotifs = subscribeNotifications(uid, (incoming) => {
      if (!initialNotifsLoadedRef.current) {
        incoming.forEach((n) => seenNotifIdsRef.current.add(n.id));
        initialNotifsLoadedRef.current = true;
      } else {
        incoming.forEach((n) => {
          if (!seenNotifIdsRef.current.has(n.id)) {
            seenNotifIdsRef.current.add(n.id);
            if (!n.read) {
              addToast(n.title, 'info');
              if (
                typeof window !== 'undefined' &&
                'Notification' in window &&
                Notification.permission === 'granted'
              ) {
                try {
                  new Notification(`FindIE: ${n.title}`, { body: n.message });
                } catch {
                  // Ignore browser notification errors in restricted iframes
                }
              }
            }
          }
        });
      }
      setNotifications(incoming);
    });

    const unsubClaims = subscribeUserClaims(uid, (incomingClaims) => {
      setClaims(incomingClaims);
    });

    return () => {
      unsubNotifs();
      unsubClaims();
    };
  }, [authReady, user?.uid]);

  // Show local preview sample cards when Firestore database is empty so the 3D UI remains vibrant
  const isShowingDemoPreview = itemsLoaded && cloudItems.length === 0;
  const items: LostFoundItem[] = useMemo(() => {
    if (cloudItems.length > 0) return cloudItems;
    if (!itemsLoaded) return [];
    return SAMPLE_ITEMS.map((s) => ({ ...s, isDemoPreview: true }));
  }, [cloudItems, itemsLoaded]);

  // Keep selected item synced if status changes in Firestore
  useEffect(() => {
    if (!selectedItemForDetail) return;
    const updated = items.find((i) => i.id === selectedItemForDetail.id);
    if (updated) {
      setSelectedItemForDetail(updated);
    }
  }, [items]);

  // Sync filter type whenever tab switches to 'lost' or 'found'
  useEffect(() => {
    if (activeTab === 'lost') {
      setFilters((prev) => ({ ...prev, type: 'lost' }));
    } else if (activeTab === 'found') {
      setFilters((prev) => ({ ...prev, type: 'found' }));
    }
  }, [activeTab]);

  // Statistics calculation
  const stats = useMemo(() => {
    const totalReported = items.length;
    const foundCount = items.filter((it) => it.type === 'found' && it.status !== 'returned').length;
    const activeLostCount = items.filter(
      (it) => it.type === 'lost' && it.status !== 'returned'
    ).length;
    const returnedCount = items.filter((it) => it.status === 'returned').length;
    return {
      totalReported,
      foundCount,
      activeLostCount,
      returnedCount,
    };
  }, [items]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Filtered and sorted items
  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        if (filters.searchQuery.trim()) {
          const queryText = filters.searchQuery.toLowerCase();
          const matchesTitle = item.title.toLowerCase().includes(queryText);
          const matchesDesc = item.description.toLowerCase().includes(queryText);
          const matchesLoc = item.location.toLowerCase().includes(queryText);
          const matchesCat = item.category.toLowerCase().includes(queryText);
          if (!matchesTitle && !matchesDesc && !matchesLoc && !matchesCat) {
            return false;
          }
        }

        if (filters.type !== 'all' && item.type !== filters.type) {
          return false;
        }
        if (filters.category && item.category !== filters.category) {
          return false;
        }
        if (filters.campusZone && item.campusZone !== filters.campusZone) {
          return false;
        }
        if (filters.status === 'active' && item.status === 'returned') {
          return false;
        }
        if (filters.status === 'returned' && item.status !== 'returned') {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'oldest') {
          return a.createdAt - b.createdAt;
        }
        return b.createdAt - a.createdAt;
      });
  }, [items, filters]);

  // Auth Handlers
  const handleSignIn = async (): Promise<FirebaseUser | null> => {
    try {
      const signedInUser = await signInWithGoogle();
      addToast(
        `Signed in as ${signedInUser.displayName || signedInUser.email}! Live alerts enabled.`,
        'success'
      );
      return signedInUser;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or failed.';
      if (!msg.includes('popup-closed-by-user')) {
        addToast('Could not complete Google Sign-In. Please try again.', 'error');
      }
      return null;
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    addToast('Signed out of FindIE.', 'info');
  };

  const handleRequestDesktopAlerts = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setDesktopPermission(perm);
    if (perm === 'granted') {
      addToast('Browser desktop alerts enabled for found items!', 'success');
    }
  };

  // Report & Item Handlers
  const handleOpenReportModal = (defaultType: ItemType = 'lost') => {
    setReportModalDefaultType(defaultType);
    setReportModalOpen(true);
  };

  const handleOpenItemDetails = (item: LostFoundItem, tab: DetailModalTab = 'details') => {
    setDetailInitialTab(tab);
    setSelectedItemForDetail(item);
  };

  const handleLaunchMatcherForItem = (item: LostFoundItem) => {
    if (item.type === 'lost') {
      setMatcherItemA(item);
      const candidateFound =
        items.find((i) => i.type === 'found' && i.category === item.category) ||
        items.find((i) => i.type === 'found') ||
        null;
      setMatcherItemB(candidateFound);
    } else {
      setMatcherItemB(item);
      const candidateLost =
        items.find((i) => i.type === 'lost' && i.category === item.category) ||
        items.find((i) => i.type === 'lost') ||
        null;
      setMatcherItemA(candidateLost);
    }
    setMatcherOpen(true);
  };

  const handleCreateReport = async (
    itemData: Omit<LostFoundItem, 'id' | 'createdAt' | 'status'>
  ) => {
    const activeUser = user || auth.currentUser;
    if (!activeUser) {
      addToast('Please sign in with Google to save reports to the cloud.', 'error');
      return;
    }

    const { matchedOwnersCount } = await createItemReport(activeUser, itemData, cloudItems);
    if (matchedOwnersCount > 0) {
      addToast(
        `Found report saved! Automatically notified ${matchedOwnersCount} matching lost-item owner(s)!`,
        'success'
      );
    } else {
      addToast(
        `${
          itemData.type === 'lost' ? 'Lost item report' : 'Found item record'
        } saved to FindIE cloud!`,
        'success'
      );
    }
    if (activeTab !== 'home') {
      setActiveTab(itemData.type === 'lost' ? 'lost' : 'found');
    }
  };

  const handleToggleStatus = async (itemId: string, newStatus: LostFoundItem['status']) => {
    await updateItemStatusInFirestore(itemId, newStatus);
    addToast('Item marked as Returned & Archived in FindIE Cloud!', 'success');
  };

  const handleDeleteItem = async (itemId: string) => {
    await deleteItemFromFirestore(itemId);
    if (selectedItemForDetail?.id === itemId) {
      setSelectedItemForDetail(null);
    }
    addToast('Item report removed from FindIE Cloud.', 'info');
  };

  const handleSendFoundAlert = async (
    item: LostFoundItem,
    holdingLocation: string,
    messageText: string,
    contactNote: string
  ) => {
    const activeUser = user || auth.currentUser;
    if (!activeUser) return;
    await sendFoundAlertNotification(activeUser, item, holdingLocation, messageText, contactNote);
    addToast(`Instant alert sent to ${item.reporterName || item.contact.name}!`, 'success');
  };

  const handleSendMessage = async (
    item: LostFoundItem,
    senderName: string,
    senderEmail: string,
    messageText: string
  ) => {
    const activeUser = user || auth.currentUser;
    if (!activeUser) return;
    await sendMessageNotification(activeUser, item, senderName, senderEmail, messageText);
    addToast(`Campus alert sent to ${item.reporterName || item.contact.name}!`, 'success');
  };

  const handleSubmitClaim = async (
    item: LostFoundItem,
    claim: Omit<ClaimRequest, 'id' | 'timestamp'>
  ) => {
    const activeUser = user || auth.currentUser;
    if (!activeUser) return;
    await submitClaimToFirestore(activeUser, item, claim);
    addToast('Verification claim saved & reporter notified!', 'success');
  };

  const handleDecideClaim = async (
    claim: ClaimRequest,
    decision: 'approved' | 'declined',
    item: LostFoundItem
  ) => {
    const ownerName = user?.displayName || item.reporterName || 'Item Reporter';
    await updateClaimDecision(claim, decision, item, ownerName);
    addToast(
      decision === 'approved'
        ? `Approved ${claim.claimantName}'s claim & notified them!`
        : `Declined ${claim.claimantName}'s claim & notified them.`,
      decision === 'approved' ? 'success' : 'info'
    );
  };

  const handleSeedCloudDemo = async () => {
    let activeUser = user || auth.currentUser;
    if (!activeUser) {
      activeUser = await handleSignIn();
      if (!activeUser) return;
    }
    if (
      !window.confirm(
        'Upload 9 sample lost & found items to your FindIE Cloud database for demonstration?'
      )
    ) {
      return;
    }
    const count = await seedDemoItemsToCloud(activeUser, SAMPLE_ITEMS);
    addToast(`Uploaded ${count} sample campus items to FindIE Cloud!`, 'success');
  };

  const handleQuickSearch = (queryText: string) => {
    setFilters((prev) => ({
      ...prev,
      searchQuery: queryText,
      type: 'all',
    }));
    setActiveTab('browse');
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setFilters({
      searchQuery: '',
      type: activeTab === 'lost' ? 'lost' : activeTab === 'found' ? 'found' : 'all',
      category: '',
      campusZone: '',
      status: 'all',
      sortBy: 'newest',
    });
  };

  const selectedItemClaims = useMemo(() => {
    if (!selectedItemForDetail) return [];
    return claims.filter((c) => c.itemId === selectedItemForDetail.id);
  }, [claims, selectedItemForDetail?.id]);

  return (
    <div className="min-h-screen cyber-grid-bg text-slate-100 flex flex-col font-sans selection:bg-violet-600 selection:text-white">
      {/* Toast Notification Stack */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenReportModal={handleOpenReportModal}
        onOpenMatcher={() => {
          setMatcherItemA(items.find((i) => i.type === 'lost') || items[0] || null);
          setMatcherItemB(items.find((i) => i.type === 'found') || items[1] || null);
          setMatcherOpen(true);
        }}
        onOpenNotifications={() => setNotificationsOpen(true)}
        unreadNotificationsCount={unreadNotificationsCount}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSeedCloudDemo={handleSeedCloudDemo}
      />

      {/* Preview Mode Banner when Cloud Database is empty */}
      {isShowingDemoPreview && (
        <div className="bg-violet-950/70 border-b border-violet-500/30 px-4 py-2.5 text-xs">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-slate-200 text-center sm:text-left">
              <BellRing className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>
                Showing interactive preview items. Post your own real report or sync demo listings to Firebase Cloud to test live notifications.
              </span>
            </div>
            <button
              onClick={handleSeedCloudDemo}
              className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>Sync Demo Items to Cloud</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Body */}
      <main className="flex-1 pb-16">
        {/* VIEW 1: HOME PAGE */}
        {activeTab === 'home' && (
          <div className="space-y-12">
            {/* Hero Section */}
            <Hero
              onReportLost={() => handleOpenReportModal('lost')}
              onReportFound={() => handleOpenReportModal('found')}
              onBrowse={() => {
                setFilters((prev) => ({ ...prev, type: 'all' }));
                setActiveTab('browse');
              }}
              onOpenMatcher={() => {
                setMatcherItemA(items.find((i) => i.type === 'lost') || items[0] || null);
                setMatcherItemB(items.find((i) => i.type === 'found') || items[1] || null);
                setMatcherOpen(true);
              }}
              onQuickSearch={handleQuickSearch}
              stats={stats}
            />

            {/* Statistics Banner with 3D Tilt */}
            <StatsBanner
              totalReported={stats.totalReported}
              foundCount={stats.foundCount}
              returnedCount={stats.returnedCount}
              activeLostCount={stats.activeLostCount}
              onFilterByStatus={(type) => {
                if (type === 'returned') {
                  setFilters((prev) => ({ ...prev, type: 'all', status: 'returned' }));
                  setActiveTab('browse');
                } else if (type === 'lost') {
                  setActiveTab('lost');
                } else if (type === 'found') {
                  setActiveTab('found');
                } else {
                  setActiveTab('browse');
                }
              }}
            />

            {/* Visual Matcher Highlight Banner */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <div className="neumorphic-panel relative rounded-3xl overflow-hidden p-6 sm:p-8 border border-cyan-400/25 shadow-2xl">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-2 text-center md:text-left">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-400/35 text-cyan-300 text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>FindIE Optical Matcher Engine</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      Found a suspect match? Compare photos with our 3D split-slider!
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                      Drag the interactive slider to align colors, case scratches, serial numbers, and stickers between reported lost items and found discoveries.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setMatcherItemA(items.find((i) => i.type === 'lost') || items[0] || null);
                      setMatcherItemB(items.find((i) => i.type === 'found') || items[1] || null);
                      setMatcherOpen(true);
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-cyan-950/60 border border-cyan-300/30 flex items-center gap-2 cursor-pointer transition-all shrink-0"
                  >
                    <SplitSquareVertical className="w-4 h-4" />
                    <span>Launch Visual Matcher</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Category Quick Browse in 3D */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">Browse by Category</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Quickly filter campus belongings</p>
                </div>
                <button
                  onClick={() => {
                    setFilters((prev) => ({ ...prev, category: '' }));
                    setActiveTab('browse');
                  }}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 perspective-1000">
                {CATEGORIES.slice(0, 10).map((cat) => {
                  const count = items.filter((it) => it.category === cat.name).length;
                  return (
                    <Card3D key={cat.name} glowColor="violet" depth={6}>
                      <button
                        onClick={() => {
                          setFilters((prev) => ({ ...prev, category: cat.name, type: 'all' }));
                          setActiveTab('browse');
                        }}
                        className="neumorphic-card w-full p-3.5 rounded-2xl border border-white/10 hover:border-cyan-400/40 transition-all text-left flex items-center justify-between group cursor-pointer h-full"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-200 group-hover:text-cyan-300 truncate transition-colors">
                            {cat.name}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">{count} listings</p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                      </button>
                    </Card3D>
                  );
                })}
              </div>
            </div>

            {/* Recent Lost & Found Reports Stream */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Recent Campus Reports
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                    Latest items reported lost or found across university buildings
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('lost')}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-950/60 text-rose-300 border border-rose-500/30 hover:bg-rose-900/60 transition-colors cursor-pointer tabular-nums"
                  >
                    View All Lost ({stats.activeLostCount})
                  </button>
                  <button
                    onClick={() => setActiveTab('found')}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-950/60 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-900/60 transition-colors cursor-pointer tabular-nums"
                  >
                    View All Found ({stats.foundCount})
                  </button>
                </div>
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1000">
                {items.slice(0, 6).map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    currentUserId={user?.uid}
                    onViewDetails={(it) => handleOpenItemDetails(it, 'details')}
                    onNotifyFound={(it) => handleOpenItemDetails(it, 'found_alert')}
                    onQuickToggleReturned={handleToggleStatus}
                    onLaunchMatcher={handleLaunchMatcherForItem}
                    onGenerateFlyer={(it) => setSelectedItemForFlyer(it)}
                  />
                ))}
              </div>

              {/* View More Button */}
              <div className="mt-8 text-center">
                <button
                  onClick={() => setActiveTab('browse')}
                  className="neumorphic-card inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/15 text-xs sm:text-sm font-bold text-slate-200 hover:border-cyan-400/40 hover:text-cyan-300 transition-all shadow-md cursor-pointer tabular-nums"
                >
                  <span>Explore All {items.length} Campus Items</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Safe Handover Banner */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
              <div className="neumorphic-panel rounded-3xl p-8 sm:p-12 relative overflow-hidden border border-violet-400/25">
                <div className="relative z-10 max-w-2xl space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/70 text-violet-300 text-xs font-semibold border border-violet-400/30">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    <span>FindIE Safe Student Guarantee</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    Lost something valuable? Don&apos;t panic.
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                    Over 80% of items posted on FindIE with clear photos or descriptions are safely returned within 48 hours. Post a report to receive real-time alerts whenever a matching discovery is logged.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      onClick={() => handleOpenReportModal('lost')}
                      className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-md"
                    >
                      Post Lost Item Now
                    </button>
                    <button
                      onClick={() => setActiveTab('about')}
                      className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer border border-white/10"
                    >
                      View Safe Exchange Desks
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Campus Mission & Community Trust Hub */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <div className="neumorphic-panel rounded-3xl p-6 sm:p-10 border border-cyan-400/20 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="max-w-3xl space-y-3">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-950/70 border border-violet-400/30 text-violet-300 text-xs font-semibold">
                      <Info className="w-4 h-4 text-cyan-400" />
                      <span>Campus Mission &amp; Community Trust Hub</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      Connecting Communities, Returning Belongings
                    </h2>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-medium">
                      FindIE is a Lost and Found platform built to help people report missing items, verify discoveries, and recover belongings with confidence.
                    </p>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      Every report is protected with privacy-first handovers, real-time owner alerts, and visual matching tools so students and staff can reunite items without exposing personal contact details publicly.
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveTab('about')}
                    className="text-xs font-bold text-cyan-300 hover:text-cyan-200 transition-colors self-start md:self-auto flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-950/50 border border-cyan-400/30 cursor-pointer shrink-0"
                  >
                    <span>Explore Safety &amp; Trust Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 perspective-1000">
                  <Card3D glowColor="violet" depth={5}>
                    <div className="neumorphic-inset p-4 rounded-2xl border border-white/10 space-y-1.5 h-full">
                      <div className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-violet-400" />
                        <span>Isolated Contact Vault</span>
                      </div>
                      <p className="text-sm font-bold text-white">Private Until Verified</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Email and phone details remain shielded from public browse cards until an owner approves a match.
                      </p>
                    </div>
                  </Card3D>

                  <Card3D glowColor="cyan" depth={5}>
                    <div className="neumorphic-inset p-4 rounded-2xl border border-white/10 space-y-1.5 h-full">
                      <div className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                        <BellRing className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Real-Time Owner Alerts</span>
                      </div>
                      <p className="text-sm font-bold text-white">Instant Match Notifications</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Receive immediate cloud notifications whenever someone logs a matching found item in your zone.
                      </p>
                    </div>
                  </Card3D>

                  <Card3D glowColor="mint" depth={5}>
                    <div className="neumorphic-inset p-4 rounded-2xl border border-white/10 space-y-1.5 h-full">
                      <div className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                        <SplitSquareVertical className="w-3.5 h-3.5 text-emerald-400" />
                        <span>3D Optical Matcher</span>
                      </div>
                      <p className="text-sm font-bold text-white">Side-by-Side Photo Check</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Drag the interactive comparison slider to inspect stickers, case textures, and markings before claiming.
                      </p>
                    </div>
                  </Card3D>

                  <Card3D glowColor="cyan" depth={5}>
                    <div className="neumorphic-inset p-4 rounded-2xl border border-white/10 space-y-1.5 h-full">
                      <div className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Proof of Ownership</span>
                      </div>
                      <p className="text-sm font-bold text-white">Challenge-Response Claims</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Finders verify serial numbers, lockscreen clues, or hidden details to prevent false claims.
                      </p>
                    </div>
                  </Card3D>

                  <Card3D glowColor="mint" depth={5}>
                    <div className="neumorphic-inset p-4 rounded-2xl border border-white/10 space-y-1.5 h-full">
                      <div className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Staffed Safe Zones</span>
                      </div>
                      <p className="text-sm font-bold text-white">Guided Campus Handovers</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Meet at staffed library circulation desks, student centers, or campus safety offices in daylight.
                      </p>
                    </div>
                  </Card3D>

                  <Card3D glowColor="violet" depth={5}>
                    <div className="neumorphic-inset p-4 rounded-2xl border border-white/10 space-y-1.5 h-full">
                      <div className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-violet-400" />
                        <span>Universal Access</span>
                      </div>
                      <p className="text-sm font-bold text-white">Synced Across Every Device</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Seamless 3D workspace across desktop, tablet, Android, and iPhone with instant cloud sync.
                      </p>
                    </div>
                  </Card3D>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: LOST ITEMS */}
        {activeTab === 'lost' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex flex-wrap items-center gap-2">
                  <span>Lost Belongings on Campus</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-rose-950/80 text-rose-300 border border-rose-500/40 tabular-nums">
                    {filteredItems.length} Missing
                  </span>
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Items students are currently searching for. Click &quot;I Found This&quot; to notify the owner immediately!
                </p>
              </div>

              <button
                onClick={() => handleOpenReportModal('lost')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-colors shadow-lg shadow-rose-950/60 cursor-pointer self-start sm:self-auto"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report What You Lost</span>
              </button>
            </div>

            <FilterBar
              filters={filters}
              setFilters={setFilters}
              totalResultsCount={filteredItems.length}
              onResetFilters={handleResetFilters}
            />

            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1000">
                {filteredItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    currentUserId={user?.uid}
                    onViewDetails={(it) => handleOpenItemDetails(it, 'details')}
                    onNotifyFound={(it) => handleOpenItemDetails(it, 'found_alert')}
                    onQuickToggleReturned={handleToggleStatus}
                    onLaunchMatcher={handleLaunchMatcherForItem}
                    onGenerateFlyer={(it) => setSelectedItemForFlyer(it)}
                  />
                ))}
              </div>
            ) : (
              <div className="neumorphic-panel rounded-2xl border border-white/10 p-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#141829] text-slate-400 flex items-center justify-center mx-auto border border-white/10">
                  <Inbox className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">No lost items match your current filter</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Try clearing your search query or selecting a different campus zone or category.
                  </p>
                </div>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={handleResetFilters}
                    className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <button
                    onClick={() => handleOpenReportModal('lost')}
                    className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-colors cursor-pointer"
                  >
                    Report a Lost Item
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: FOUND ITEMS */}
        {activeTab === 'found' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex flex-wrap items-center gap-2">
                  <span>Found Items Waiting to be Claimed</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 tabular-nums">
                    {filteredItems.length} Available
                  </span>
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Discovered across lecture halls, gym lockers, and cafes. Review and submit ownership verification to claim!
                </p>
              </div>

              <button
                onClick={() => handleOpenReportModal('found')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-colors shadow-lg shadow-cyan-950/60 cursor-pointer self-start sm:self-auto"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report Item You Found</span>
              </button>
            </div>

            <FilterBar
              filters={filters}
              setFilters={setFilters}
              totalResultsCount={filteredItems.length}
              onResetFilters={handleResetFilters}
            />

            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1000">
                {filteredItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    currentUserId={user?.uid}
                    onViewDetails={(it) => handleOpenItemDetails(it, 'details')}
                    onNotifyFound={(it) => handleOpenItemDetails(it, 'found_alert')}
                    onQuickToggleReturned={handleToggleStatus}
                    onLaunchMatcher={handleLaunchMatcherForItem}
                    onGenerateFlyer={(it) => setSelectedItemForFlyer(it)}
                  />
                ))}
              </div>
            ) : (
              <div className="neumorphic-panel rounded-2xl border border-white/10 p-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#141829] text-slate-400 flex items-center justify-center mx-auto border border-white/10">
                  <Inbox className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">No found items match your filter</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Try adjusting your category or campus location filter.
                  </p>
                </div>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={handleResetFilters}
                    className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <button
                    onClick={() => handleOpenReportModal('found')}
                    className="px-4 py-2 text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-colors cursor-pointer"
                  >
                    Report Found Belonging
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 4: BROWSE & SEARCH ALL */}
        {activeTab === 'browse' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Search &amp; Filter Campus Directory
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Search by item title, keyword, location, date, or category across both Lost and Found listings.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setMatcherItemA(items.find((i) => i.type === 'lost') || items[0] || null);
                    setMatcherItemB(items.find((i) => i.type === 'found') || items[1] || null);
                    setMatcherOpen(true);
                  }}
                  className="px-3.5 py-2 text-xs font-bold text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 rounded-xl hover:bg-cyan-900/60 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <SplitSquareVertical className="w-3.5 h-3.5" />
                  <span>Visual Matcher</span>
                </button>
                <button
                  onClick={() => handleOpenReportModal('lost')}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl transition-colors cursor-pointer shadow-md"
                >
                  + Report Item
                </button>
              </div>
            </div>

            <FilterBar
              filters={filters}
              setFilters={setFilters}
              totalResultsCount={filteredItems.length}
              onResetFilters={handleResetFilters}
            />

            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1000">
                {filteredItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    currentUserId={user?.uid}
                    onViewDetails={(it) => handleOpenItemDetails(it, 'details')}
                    onNotifyFound={(it) => handleOpenItemDetails(it, 'found_alert')}
                    onQuickToggleReturned={handleToggleStatus}
                    onLaunchMatcher={handleLaunchMatcherForItem}
                    onGenerateFlyer={(it) => setSelectedItemForFlyer(it)}
                  />
                ))}
              </div>
            ) : (
              <div className="neumorphic-panel rounded-2xl border border-white/10 p-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#141829] text-slate-400 flex items-center justify-center mx-auto border border-white/10">
                  <Search className="w-7 h-7 text-violet-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    No items found matching &quot;{filters.searchQuery || 'selected criteria'}&quot;
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Try broader search terms, check the spelling, or clear category and zone filters.
                  </p>
                </div>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 text-xs font-bold text-white bg-violet-600 hover:bg-violet-500 rounded-xl transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW 5: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-400">
                Loading analytics dashboard...
              </div>
            }
          >
            <DashboardView
              items={items}
              currentUserId={user?.uid}
              unreadNotificationsCount={unreadNotificationsCount}
              onOpenNotifications={() => setNotificationsOpen(true)}
              onViewItem={(it) => handleOpenItemDetails(it, 'details')}
              onToggleStatus={handleToggleStatus}
              onDeleteItem={handleDeleteItem}
              onOpenReport={handleOpenReportModal}
              onLaunchMatcher={handleLaunchMatcherForItem}
            />
          </Suspense>
        )}

        {/* VIEW 6: ABOUT US */}
        {activeTab === 'about' && (
          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-400">
                Loading safety &amp; mission hub...
              </div>
            }
          >
            <AboutView />
          </Suspense>
        )}
      </main>

      {/* MODAL 1: Report Item Modal */}
      {reportModalOpen && (
        <Suspense fallback={null}>
          <ReportModal
            isOpen={reportModalOpen}
            onClose={() => setReportModalOpen(false)}
            onSubmit={handleCreateReport}
            defaultType={reportModalDefaultType}
            user={user}
            onSignIn={handleSignIn}
          />
        </Suspense>
      )}

      {/* MODAL 2: Item Detail Modal */}
      {selectedItemForDetail && (
        <Suspense fallback={null}>
          <ItemDetailModal
            item={selectedItemForDetail}
            initialTab={detailInitialTab}
            isOpen={Boolean(selectedItemForDetail)}
            onClose={() => setSelectedItemForDetail(null)}
            currentUser={user}
            onSignIn={handleSignIn}
            claimsForItem={selectedItemClaims}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDeleteItem}
            onSubmitClaim={handleSubmitClaim}
            onSendFoundAlert={handleSendFoundAlert}
            onSendMessage={handleSendMessage}
            onDecideClaim={handleDecideClaim}
            onLaunchMatcher={handleLaunchMatcherForItem}
            onOpenFlyer={(it) => setSelectedItemForFlyer(it)}
            onNotify={addToast}
          />
        </Suspense>
      )}

      {/* MODAL 3: Interactive Visual Matcher & Comparison Slider Modal */}
      {matcherOpen && (
        <Suspense fallback={null}>
          <VisualMatcherModal
            isOpen={matcherOpen}
            onClose={() => setMatcherOpen(false)}
            items={items}
            initialItemA={matcherItemA}
            initialItemB={matcherItemB}
            onSelectMatch={(matchedItem) => {
              handleOpenItemDetails(matchedItem, 'details');
            }}
          />
        </Suspense>
      )}

      {/* MODAL 4: Campus Printable Flyer Modal */}
      {selectedItemForFlyer && (
        <Suspense fallback={null}>
          <CampusFlyerModal
            item={selectedItemForFlyer}
            isOpen={Boolean(selectedItemForFlyer)}
            onClose={() => setSelectedItemForFlyer(null)}
            onShareSuccess={() => addToast('Flyer link copied to clipboard!', 'success')}
          />
        </Suspense>
      )}

      {/* MODAL 5: Real-Time Notifications Center */}
      {notificationsOpen && (
        <Suspense fallback={null}>
          <NotificationsModal
            isOpen={notificationsOpen}
            onClose={() => setNotificationsOpen(false)}
            notifications={notifications}
            items={items}
            isSignedIn={Boolean(user)}
            onSignIn={handleSignIn}
            onMarkRead={(id) => markNotificationRead(id)}
            onMarkAllRead={() => markAllNotificationsRead(notifications)}
            onDeleteNotification={(id) => deleteNotificationFromFirestore(id)}
            onViewItem={(it) => handleOpenItemDetails(it, 'details')}
            onCompareMatch={(itemA, itemB) => {
              setMatcherItemA(itemA);
              setMatcherItemB(itemB || null);
              setMatcherOpen(true);
            }}
            desktopPermission={desktopPermission}
            onRequestDesktopAlerts={handleRequestDesktopAlerts}
          />
        </Suspense>
      )}

      {/* Footer in Aurora Cyber Glass Style */}
      <footer className="bg-[#060913]/85 backdrop-blur-xl border-t border-cyan-500/15 mt-auto print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand column */}
            <div className="space-y-3 md:col-span-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white flex items-center justify-center font-bold shadow-md">
                  <Compass className="w-5 h-5" />
                </div>
                <span className="text-lg font-black text-white tracking-tight">
                  Find<span className="text-cyan-400">IE</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Campus 3D lost &amp; found network connecting students across university halls and campus zones.
              </p>
              <div className="text-[11px] text-slate-500">
                Real-time cloud reports &amp; found-item alerts synced across devices.
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
                Navigation
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button
                    onClick={() => setActiveTab('home')}
                    className="hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('lost')}
                    className="hover:text-cyan-300 transition-colors cursor-pointer tabular-nums"
                  >
                    Lost Belongings ({stats.activeLostCount})
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('found')}
                    className="hover:text-cyan-300 transition-colors cursor-pointer tabular-nums"
                  >
                    Found Items ({stats.foundCount})
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('browse')}
                    className="hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    Search &amp; Filter
                  </button>
                </li>
              </ul>
            </div>

            {/* Tools & Resources */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
                Platform Tools
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button
                    onClick={() => {
                      setMatcherItemA(items.find((i) => i.type === 'lost') || items[0] || null);
                      setMatcherItemB(items.find((i) => i.type === 'found') || items[1] || null);
                      setMatcherOpen(true);
                    }}
                    className="hover:text-cyan-300 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <SplitSquareVertical className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Visual Image Matcher</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleOpenReportModal('lost')}
                    className="hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    Report Lost Item
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleOpenReportModal('found')}
                    className="hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    Report Found Item
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className="hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    Campus Analytics Dashboard
                  </button>
                </li>
              </ul>
            </div>

            {/* Safe Handover Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-2">
                Campus Safe Zones
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Always meet in daylight at the University Library Circulation Desk or Campus Safety Substation.
              </p>
              <div className="pt-2">
                <button
                  onClick={handleSeedCloudDemo}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Sync Demo Seed Data to Cloud</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
            <div className="font-semibold text-slate-200 flex items-center gap-2">
              <span className="text-cyan-400">✦</span>
              <span>FindIE © 2026 | Campus Lost &amp; Found Platform</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 text-slate-400">
              <a
                href="https://findie.ai.studio"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cyan-300 transition-colors"
              >
                findie.ai.studio
              </a>
              <span>·</span>
              <button
                onClick={() => setActiveTab('about')}
                className="hover:text-cyan-300 transition-colors cursor-pointer"
              >
                Trust &amp; Safety Hub
              </button>
              <span>·</span>
              <span>Campus Recovery Network</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

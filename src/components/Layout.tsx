import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { 
  Home, 
  Calendar, 
  Utensils, 
  ShoppingBag,
  Settings,
  Menu,
  X,
  Package,
  Activity,
  Users,
  MessageSquare,
  Zap,
  Bell,
  Dumbbell,
  ClipboardCheck,
  TrendingUp,
  Apple,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentApp: 'natif_body' | 'nutricoaching';
  setCurrentApp: (app: 'natif_body' | 'nutricoaching') => void;
  onLogout?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeTab, 
  setActiveTab, 
  currentApp,
  setCurrentApp,
  onLogout 
}) => {
  const { currentUser, users, notifications, bilanRequests, markNotificationRead } = useAppContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const isCoach = currentUser.role === 'admin' || currentUser.role === 'coach';

  // Badges calculation
  const pendingInscriptionsCount = bilanRequests.filter(r => r.status === 'en_attente').length;
  const pendingNutriClientsCount = users.filter(
    u =>
      u.role === 'client' &&
      (u.nutritionQuestionnaireStatus === 'envoye' ||
        u.nutritionQuestionnaireStatus === 'en_validation' ||
        (u.status === 'pending' && Boolean(u.settings?.baseKcal)))
  ).length;

  const unreadCount = notifications.filter(n => n.userId === currentUser.id && !n.read).length;
  const myNotifications = notifications.filter(n => n.userId === currentUser.id);

  interface NavSection {
    sectionTitle: string;
    universe?: 'common' | 'training' | 'food';
    icon?: any;
    items: {
      id: string;
      icon: any;
      label: string;
      badge?: number;
    }[];
  }

  // --- SECTIONS DISPATCH ---

  // 1. Unified Coach & Administrator navigation (Natif Body)
  const coachUnifiedSections: NavSection[] = [
    {
      sectionTitle: 'COMMUN',
      universe: 'common',
      items: [
        { 
          id: 'coach_dashboard', 
          icon: Home, 
          label: 'Vue d’ensemble' 
        },
        { 
          id: 'clients', 
          icon: Users, 
          label: 'Adhérents du club',
          badge: (pendingNutriClientsCount + pendingInscriptionsCount) > 0 ? (pendingNutriClientsCount + pendingInscriptionsCount) : undefined
        },
        { 
          id: 'settings', 
          icon: Settings, 
          label: 'Paramètres' 
        },
      ]
    },
    {
      sectionTitle: 'NATIF TRAINING',
      universe: 'training',
      icon: Dumbbell,
      items: [
        { 
          id: 'coach_inscriptions', 
          icon: ClipboardCheck, 
          label: 'Inscriptions en attente',
          badge: pendingInscriptionsCount > 0 ? pendingInscriptionsCount : undefined
        },
        { 
          id: 'coach_sports', 
          icon: Dumbbell, 
          label: 'Programmes & Exercices' 
        },
        { 
          id: 'coach_sport_chat', 
          icon: MessageSquare, 
          label: 'Messagerie Sport' 
        },
      ]
    },
    {
      sectionTitle: 'NATIF FOOD',
      universe: 'food',
      icon: Apple,
      items: [
        { 
          id: 'foods', 
          icon: Package, 
          label: 'Base d’aliments' 
        },
        { 
          id: 'coach_ia', 
          icon: Zap, 
          label: 'Assistant IA' 
        },
      ]
    }
  ];

  // 2. Client Natif Training (100% Sport)
  const clientNatifBodySections: NavSection[] = [
    {
      sectionTitle: 'Natif Training • Sport',
      items: [
        { id: 'sport_dashboard', icon: Dumbbell, label: 'Mes Entraînements' },
        { 
          id: 'onboarding_preparation', 
          icon: ClipboardCheck, 
          label: 'Mon Accompagnement',
          badge: (currentUser.sportQuestionnaireStatus !== 'disponible' || currentUser.nutritionQuestionnaireStatus !== 'disponible') ? 1 : undefined
        },
        { id: 'sport_progression', icon: TrendingUp, label: 'Progression & Max' },
        { id: 'sport_messages', icon: MessageSquare, label: 'Mon Coach Sportif' },
      ]
    },
    {
      sectionTitle: 'Mon Compte',
      items: [
        { id: 'settings', icon: Settings, label: 'Paramètres' },
      ]
    }
  ];

  // 3. Client Natif Food (100% Nutrition)
  const clientNutriCoachingSections: NavSection[] = [
    {
      sectionTitle: 'Mon Espace Natif Food',
      items: [
        { id: 'plan', icon: Calendar, label: 'Plan du jour' },
        { id: 'nutrition', icon: Utensils, label: 'Nutrition / Générateur' },
        { id: 'mon_extra', icon: Apple, label: 'Mon extra' },
        { id: 'mes_depenses', icon: Zap, label: 'Mes dépenses' },
        { id: 'tracking', icon: Activity, label: 'Mon Suivi' },
        { id: 'blood_test', icon: Activity, label: 'Bilan Sanguin' },
        ...(currentUser.role !== 'autonomous' ? [{ id: 'client_messages', icon: MessageSquare, label: 'Messagerie nutrition' }] : []),
        { id: 'courses', icon: ShoppingBag, label: 'Liste de courses' },
        { id: 'client_dashboard', icon: Home, label: 'Vue d’ensemble' },
      ]
    },
    {
      sectionTitle: 'Mon Compte',
      items: [
        { id: 'settings', icon: Settings, label: 'Paramètres' },
      ]
    }
  ];

  const currentSections = isCoach
    ? coachUnifiedSections
    : (currentApp === 'natif_body' ? clientNatifBodySections : clientNutriCoachingSections);

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-50 font-sans">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-zinc-900 border-r border-zinc-800">
        
        {/* BRAND LOGO HEADER */}
        <div className="p-6 pb-5 border-b border-zinc-800/60 mb-4">
          <div className="flex items-center space-x-3">
            {isCoach ? (
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-500 via-teal-500 to-emerald-500 flex items-center justify-center font-black text-zinc-950 text-base shadow-lg shadow-emerald-500/20">
                <Dumbbell className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
              </div>
            ) : currentApp === 'natif_body' ? (
              <div className="w-9 h-9 rounded-xl bg-sky-500 flex items-center justify-center font-black text-zinc-950 text-base shadow-sm">
                <Dumbbell className="w-5 h-5 text-zinc-950" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-black text-emerald-400 text-base shadow-sm">
                <Apple className="w-5 h-5 text-emerald-400" />
              </div>
            )}
            
            <div>
              <h1 className="text-base font-black tracking-tight text-white leading-tight">
                {isCoach ? 'NATIF BODY' : currentApp === 'natif_body' ? 'NATIF TRAINING' : 'NATIF FOOD'}
              </h1>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mt-0.5">
                {isCoach 
                  ? 'Administration du Club'
                  : (currentApp === 'natif_body' ? 'Natif Training • Sport' : 'Mon Espace Natif Food')
                }
              </span>
            </div>
          </div>

          {isCoach && (
            <div className="mt-3.5 grid grid-cols-2 gap-1.5">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/25">
                <Dumbbell className="w-3 h-3 text-sky-400 shrink-0" />
                <span className="text-[10px] font-black text-sky-300 tracking-wide truncate">Training</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
                <Apple className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="text-[10px] font-black text-emerald-300 tracking-wide truncate">Food</span>
              </div>
            </div>
          )}
        </div>

        {/* CLIENT IN NATIF FOOD: RETURN BUTTON */}
        {!isCoach && currentApp === 'nutricoaching' && (
          <div className="px-4 mb-4">
            <button
              onClick={() => {
                setCurrentApp('natif_body');
                setActiveTab('sport_dashboard');
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition-all border border-zinc-700 flex items-center justify-center gap-2 text-center"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-sky-400" />
              <span>Retour Natif Training</span>
            </button>
          </div>
        )}

        {/* SIDEBAR NAVIGATION ITEMS */}
        <nav className="flex-1 px-4 space-y-5 overflow-y-auto pb-6 scrollbar-thin">
          {currentSections.map(sec => {
            const isTraining = sec.universe === 'training';
            const isFood = sec.universe === 'food';
            const SecIcon = sec.icon;
            return (
              <div key={sec.sectionTitle} className="space-y-1">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg mb-1.5 ${
                  isTraining
                    ? 'bg-sky-500/10 border border-sky-500/20'
                    : isFood
                    ? 'bg-emerald-500/10 border border-emerald-500/20'
                    : ''
                }`}>
                  {SecIcon && (
                    <SecIcon className={`w-3.5 h-3.5 shrink-0 ${
                      isTraining ? 'text-sky-400' : isFood ? 'text-emerald-400' : 'text-zinc-400'
                    }`} />
                  )}
                  <span className={`text-[10px] font-black uppercase tracking-widest ${
                    isTraining ? 'text-sky-300' : isFood ? 'text-emerald-300' : 'text-zinc-400'
                  }`}>
                    {sec.sectionTitle}
                  </span>
                </div>

                {sec.items.map(tab => {
                  const isActive = activeTab === tab.id;
                  const activeClasses = isTraining
                    ? 'bg-sky-500 text-zinc-950 font-bold shadow-md shadow-sky-500/20'
                    : 'bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20';
                  const badgeActiveClasses = isTraining
                    ? 'bg-zinc-950 text-sky-400'
                    : 'bg-zinc-950 text-emerald-400';
                  const badgeIdleClasses = isTraining
                    ? 'bg-sky-500 text-zinc-950'
                    : 'bg-emerald-500 text-zinc-950';

                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center justify-between w-full px-3 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                        isActive
                          ? activeClasses
                          : 'text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-50'
                      }`}
                    >
                      <div className="flex items-center">
                        <tab.icon className={`w-4 h-4 mr-2.5 flex-shrink-0 ${
                          isActive
                            ? 'text-zinc-950'
                            : isTraining
                            ? 'text-sky-400/80'
                            : isFood
                            ? 'text-emerald-400/80'
                            : 'text-zinc-400'
                        }`} />
                        <span>{tab.label}</span>
                      </div>

                      {tab.badge !== undefined && (
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                          isActive ? badgeActiveClasses : badgeIdleClasses
                        }`}>
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* USER PROFILE & LOGOUT */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900/50">
          <div className="flex items-center justify-between mb-3 px-2">
            <div className="truncate">
              <span className="text-xs font-bold text-white block truncate">{currentUser.name}</span>
              <span className="text-[10px] text-zinc-400 capitalize">
                {currentUser.role === 'admin' ? 'Administrateur' : currentUser.role === 'coach' ? 'Coach' : 'Adhérent Club'}
              </span>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full py-2 px-3 rounded-xl text-left font-bold text-xs text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-colors flex items-center justify-center border border-red-500/20"
          >
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile Header & Menu */}
      <div className="md:hidden flex flex-col fixed inset-0 z-50 pointer-events-none">
        <header className="flex items-center justify-between p-4 bg-zinc-900 border-b border-zinc-800 pointer-events-auto">
          <div className="flex items-center gap-2.5">
            {isCoach ? (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 via-teal-500 to-emerald-500 flex items-center justify-center font-black text-zinc-950">
                <Dumbbell className="w-4 h-4 text-zinc-950" />
              </div>
            ) : currentApp === 'natif_body' ? (
              <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center font-black text-zinc-950">
                <Dumbbell className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-black text-emerald-400">
                <Apple className="w-4 h-4" />
              </div>
            )}
            <div>
              <h1 className="text-sm font-black text-white leading-none">
                {isCoach ? 'NATIF BODY' : currentApp === 'natif_body' ? 'NATIF TRAINING' : 'NATIF FOOD'}
              </h1>
              <span className="text-[9px] text-zinc-400 uppercase font-bold tracking-widest block mt-0.5">
                {isCoach ? 'Administration Club' : 'Espace Adhérent'}
              </span>
            </div>
          </div>
          
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-zinc-300">
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </header>
        
        {isMobileMenuOpen && (
          <div className="flex-1 bg-zinc-950/80 pointer-events-auto" onClick={() => setIsMobileMenuOpen(false)}>
            <nav className="bg-zinc-900 border-r border-zinc-800 p-4 space-y-4 h-full w-64 shadow-xl flex flex-col overflow-y-auto" onClick={e => e.stopPropagation()}>
              
              {/* Mobile Return button for Client */}
              {!isCoach && currentApp === 'nutricoaching' && (
                <button
                  onClick={() => {
                    setCurrentApp('natif_body');
                    setActiveTab('sport_dashboard');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-zinc-800 text-zinc-200 text-xs font-bold border border-zinc-700 flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-sky-400" />
                  <span>Retour Natif Training</span>
                </button>
              )}

              {currentSections.map(sec => {
                const isTraining = sec.universe === 'training';
                const isFood = sec.universe === 'food';
                const SecIcon = sec.icon;
                return (
                  <div key={sec.sectionTitle} className="space-y-1">
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg mb-1 ${
                      isTraining
                        ? 'bg-sky-500/10 border border-sky-500/20'
                        : isFood
                        ? 'bg-emerald-500/10 border border-emerald-500/20'
                        : ''
                    }`}>
                      {SecIcon && (
                        <SecIcon className={`w-3 h-3 ${isTraining ? 'text-sky-400' : isFood ? 'text-emerald-400' : 'text-zinc-400'}`} />
                      )}
                      <span className={`text-[10px] font-black uppercase tracking-widest ${
                        isTraining ? 'text-sky-300' : isFood ? 'text-emerald-300' : 'text-zinc-500'
                      }`}>
                        {sec.sectionTitle}
                      </span>
                    </div>
                    {sec.items.map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`flex items-center justify-between w-full px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
                          activeTab === tab.id
                            ? (isTraining ? 'bg-sky-500 text-zinc-950 font-bold' : 'bg-emerald-500 text-zinc-950 font-bold')
                            : 'text-zinc-400 hover:bg-zinc-800'
                        }`}
                      >
                        <div className="flex items-center">
                          <tab.icon className="w-4 h-4 mr-2.5 flex-shrink-0" />
                          <span>{tab.label}</span>
                        </div>
                        {tab.badge !== undefined && (
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                            isTraining ? 'bg-sky-500 text-zinc-950' : 'bg-emerald-500 text-zinc-950'
                          }`}>
                            {tab.badge}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                );
              })}

              <div className="pt-4 border-t border-zinc-800 mt-auto">
                <button 
                  onClick={onLogout}
                  className="w-full py-2 px-3 rounded-xl text-center font-bold text-xs text-red-400 hover:bg-red-950/30 transition-colors border border-red-500/20"
                >
                  Déconnexion
                </button>
              </div>
            </nav>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top Bar Header */}
        <div className="h-16 bg-zinc-900/70 backdrop-blur-md border-b border-zinc-800 flex items-center justify-between px-4 md:px-8 shrink-0 relative">
          
          {/* Left: Unified Natif Body Admin Banner or Client Context */}
          <div className="flex items-center gap-3">
            {isCoach ? (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-bold shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-white font-black tracking-wide">NATIF BODY</span>
                  <span className="text-zinc-500 text-[11px] border-l border-zinc-800 pl-2 ml-0.5 hidden sm:inline">
                    Administration
                  </span>
                </div>
                <div className="hidden md:flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/25 text-sky-300 text-[11px] font-bold">
                    <Dumbbell className="w-3 h-3 text-sky-400" />
                    Natif Training
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-bold">
                    <Apple className="w-3 h-3 text-emerald-400" />
                    Natif Food
                  </span>
                </div>
              </div>
            ) : (
              // Client Header indicator
              <div className="flex items-center gap-3">
                {currentApp === 'nutricoaching' && (
                  <button
                    onClick={() => {
                      setCurrentApp('natif_body');
                      setActiveTab('sport_dashboard');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Retour à Natif Training</span>
                  </button>
                )}
                <span className="text-xs font-bold text-zinc-400 hidden sm:inline">
                  {currentApp === 'natif_body' ? 'Natif Training • Sport Club' : 'Natif Food • Plan Nutritionnel'}
                </span>
              </div>
            )}
          </div>

          {/* Right: User Name & Notifications */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs font-bold text-white bg-zinc-800 px-2.5 py-1.5 rounded-xl border border-zinc-700">
                {currentUser.name}
              </span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="relative p-2.5 text-zinc-400 hover:text-zinc-50 transition-colors rounded-xl hover:bg-zinc-800 border border-zinc-800"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-zinc-900"></span>
                )}
              </button>
              
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div className="p-3.5 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
                    <h3 className="text-xs font-black text-white uppercase tracking-wider">Notifications ({myNotifications.length})</h3>
                    {unreadCount > 0 && (
                      <button 
                        onClick={() => myNotifications.forEach(n => markNotificationRead(n.id))}
                        className="text-[11px] text-emerald-400 cursor-pointer hover:underline font-bold"
                      >
                        Tout marquer lu
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-zinc-800/60">
                    {myNotifications.length === 0 ? (
                      <p className="p-6 text-xs text-zinc-500 text-center">Aucune notification.</p>
                    ) : (
                      myNotifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => markNotificationRead(n.id)}
                          className={`p-4 hover:bg-zinc-800/50 transition-colors cursor-pointer ${!n.read ? 'bg-zinc-950/60' : ''}`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className={`text-xs font-bold ${n.type === 'alert' ? 'text-amber-400' : 'text-emerald-400'}`}>
                              {n.title}
                            </span>
                            <span className="text-[10px] text-zinc-500">{n.date.split(' ')[1] || n.date}</span>
                          </div>
                          <p className="text-xs text-zinc-300 leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

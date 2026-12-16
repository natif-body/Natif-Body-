import React, { useState } from 'react';
import { AppProvider, useAppContext } from './store/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { PlanDuJour } from './pages/PlanDuJour';
import { MonExtra } from './pages/MonExtra';
import { MesDepenses } from './pages/MesDepenses';
import { BaseAliments } from './pages/BaseAliments';
import { ListeCourses } from './pages/ListeCourses';
import { Suivi } from './pages/Suivi';
import { BloodTestAnalyzer } from './pages/BloodTestAnalyzer';
import { Parametres } from './pages/Parametres';
import { DietGenerator } from './components/DietGenerator';
import { CoachDashboard } from './pages/coach/CoachDashboard';
import { ClientList } from './pages/coach/ClientList';
import { CoachAI } from './pages/coach/CoachAI';
import { ClientDashboard } from './pages/client/ClientDashboard';
import { ClientProfile } from './pages/coach/ClientProfile';
import { ClientMessages } from './pages/client/ClientMessages';
import { NatifBodyHome } from './pages/NatifBodyHome';
import { SportDashboard } from './pages/client/SportDashboard';
import { SportProgression } from './pages/client/SportProgression';
import { SportChat } from './pages/client/SportChat';
import { PendingBilanRequests } from './pages/coach/PendingBilanRequests';
import { SportProgramsManager } from './pages/coach/SportProgramsManager';
import { CoachSportMembers } from './pages/coach/CoachSportMembers';
import { SignupWizard } from './pages/SignupWizard';
import { OnboardingPreparationScreen } from './pages/client/OnboardingPreparationScreen';
import { MemberOnboardingFlow } from './components/onboarding/MemberOnboardingFlow';
import { User } from './types';

function AppContent() {
  const { currentUser, users, updateUser, authStatus, signOutUser, syncError, clearSyncError, isStaffSession, viewingAs, viewAs, isTester } = useAppContext();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [holdEntry, setHoldEntry] = useState(false);
  const [currentApp, setCurrentApp] = useState<'natif_body' | 'nutricoaching'>('natif_body');
  const [activeTab, setActiveTab] = useState('sport_dashboard');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [showNutritionWizard, setShowNutritionWizard] = useState(false);
  const [showUnifiedOnboarding, setShowUnifiedOnboarding] = useState(false);

  const selectedClient = selectedClientId
    ? (users.find(u => u.id === selectedClientId) || null)
    : null;

  React.useEffect(() => {
    const handleNavigate = (e: any) => {
      const target = e.detail;
      if (['plan', 'nutrition', 'mon_extra', 'mes_depenses', 'tracking', 'blood_test', 'client_messages', 'courses', 'client_dashboard', 'coach_dashboard', 'clients', 'foods', 'coach_ia'].includes(target)) {
        setCurrentApp('nutricoaching');
      } else if (['sport_dashboard', 'onboarding_preparation', 'sport_progression', 'sport_messages', 'coach_inscriptions', 'coach_sports', 'coach_members_sport', 'coach_sport_chat'].includes(target)) {
        setCurrentApp('natif_body');
      }
      setActiveTab(target);
    };

    const handleOpenNutritionWizard = () => {
      setShowNutritionWizard(true);
    };

    window.addEventListener('navigate', handleNavigate);
    window.addEventListener('open_nutrition_wizard', handleOpenNutritionWizard);
    return () => {
      window.removeEventListener('navigate', handleNavigate);
      window.removeEventListener('open_nutrition_wizard', handleOpenNutritionWizard);
    };
  }, []);

  const enterApp = (user: User) => {
          setIsAuthenticated(true);
          setCurrentApp('natif_body');
          if (user.role === 'admin' || user.role === 'coach') {
            setActiveTab('coach_dashboard');
          } else {
            const needsSportQuestionnaire =
              user.sportQuestionnaireStatus === 'a_completer' ||
              user.sportQuestionnaireStatus === 'en_cours';
            const needsNutriQuestionnaire =
              user.nutritionQuestionnaireStatus === 'a_completer' ||
              user.nutritionQuestionnaireStatus === 'en_cours';

            // Auto-activate Natif Food & Natif Training upon member's connection so they can complete onboarding
            if ((needsNutriQuestionnaire || needsSportQuestionnaire) && (user.hasNatifFood === false || user.hasNutriCoaching === false)) {
              updateUser(user.id, { hasNatifFood: true, hasNutriCoaching: true });
            }

            if (needsSportQuestionnaire || needsNutriQuestionnaire) {
              setActiveTab('onboarding_preparation');
              setShowUnifiedOnboarding(true);
            } else if (user.status === 'pending' || user.sportProgramStatus !== 'disponible' || user.nutritionQuestionnaireStatus !== 'disponible') {
              setActiveTab('onboarding_preparation');
            } else {
              setActiveTab('sport_dashboard');
            }
          }
        };

  // Entrée automatique dans l'app dès que la session Firebase est prête (connexion ou rechargement de page)
  React.useEffect(() => {
    if (authStatus === 'ready' && !isAuthenticated && !holdEntry && currentUser.id !== 'guest') {
      enterApp(currentUser);
    }
    if ((authStatus === 'signed_out' || authStatus === 'unverified' || authStatus === 'no_account') && isAuthenticated) {
      setIsAuthenticated(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authStatus, holdEntry, currentUser.id, isAuthenticated]);

  // Lien direct vers le questionnaire Natif Food (ex. ?questionnaire=food) pour tester rapidement
  React.useEffect(() => {
    if (!isAuthenticated) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('questionnaire') === 'food') {
      setShowNutritionWizard(true);
      params.delete('questionnaire');
      const q = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (q ? `?${q}` : ''));
    }
  }, [isAuthenticated]);

  const errorBanner = syncError ? (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] max-w-md w-[calc(100%-2rem)] bg-red-950/95 border border-red-500/40 text-red-200 text-sm rounded-xl px-4 py-3 shadow-2xl flex items-start gap-3">
      <span className="flex-1">{syncError}</span>
      <button onClick={clearSyncError} className="text-red-300 hover:text-white font-bold">✕</button>
    </div>
  ) : null;

  if (!isAuthenticated && !holdEntry && (authStatus === 'loading' || authStatus === 'syncing' || authStatus === 'ready')) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-4 text-zinc-400 font-sans">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm">Chargement de ton espace…</p>
        {errorBanner}
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <NatifBodyHome onHoldEntry={setHoldEntry} />
        {errorBanner}
      </>
    );
  }

  const handleSelectClient = (client: User) => {
    setSelectedClientId(client.id);
  };

  const handleBackToDashboard = () => {
    setSelectedClientId(null);
    setActiveTab('clients');
  };

  const handleAppChange = (app: 'natif_body' | 'nutricoaching') => {
    setCurrentApp(app);
    setSelectedClientId(null);
    const isCoach = currentUser.role === 'admin' || currentUser.role === 'coach';
    
    if (app === 'natif_body') {
      if (isCoach) {
        setActiveTab('coach_dashboard');
      } else if (currentUser.status === 'pending' && currentUser.sportQuestionnaireStatus !== 'disponible' && currentUser.nutritionQuestionnaireStatus !== 'disponible') {
        setActiveTab('onboarding_preparation');
      } else {
        setActiveTab('sport_dashboard');
      }
    } else {
      setActiveTab(isCoach ? 'coach_dashboard' : 'plan');
    }
  };

  const renderContent = () => {
    // If viewing a specific client profile (live from users store)
    if (selectedClient) {
      return <ClientProfile client={selectedClient} onBack={handleBackToDashboard} />;
    }

    switch (activeTab) {
      // ----------------------------------------------------
      // NATIF BODY SPORT COACHING (Exclusive Sport Club)
      // ----------------------------------------------------
      case 'onboarding_preparation':
        return (
          <OnboardingPreparationScreen 
            user={currentUser}
            onNavigateToTab={(tab) => {
              if (['plan', 'nutrition', 'mon_extra', 'mes_depenses', 'tracking', 'blood_test', 'client_messages', 'courses', 'client_dashboard', 'coach_dashboard', 'clients', 'foods', 'coach_ia'].includes(tab)) {
                setCurrentApp('nutricoaching');
              }
              setActiveTab(tab);
            }}
            onOpenNutriCoaching={() => {
              setCurrentApp('nutricoaching');
              setActiveTab('plan');
            }}
            onContinueToDashboard={() => setActiveTab('sport_dashboard')} 
          />
        );
      case 'sport_dashboard': 
        return (
          <SportDashboard 
            onNavigateToTab={(tab) => {
              if (['plan', 'nutrition', 'mon_extra'].includes(tab)) {
                setCurrentApp('nutricoaching');
              }
              setActiveTab(tab);
            }} 
            onOpenNutritionWizard={() => setShowNutritionWizard(true)}
            onOpenNutriCoaching={() => {
              setCurrentApp('nutricoaching');
              setActiveTab('plan');
            }}
          />
        );
      case 'sport_progression': 
        return <SportProgression />;
      case 'sport_messages': 
        return <SportChat />;

      // Natif Body Coach & Admin
      case 'coach_inscriptions': 
        return <PendingBilanRequests />;
      case 'coach_sports': 
        return <SportProgramsManager />;
      case 'coach_members_sport': 
        return <ClientList onSelectClient={handleSelectClient} />;
      case 'coach_sport_chat': 
        return <SportChat />;

      // ----------------------------------------------------
      // NUTRICOACHING MODULE (100% Original Interface)
      // ----------------------------------------------------
      // Coach NutriCoaching
      case 'coach_dashboard': 
        return <CoachDashboard onSelectClient={handleSelectClient} />;
      case 'clients': 
        return <ClientList onSelectClient={handleSelectClient} />;
      case 'foods': 
        return <BaseAliments />;
      case 'coach_ia': 
        return <CoachAI />;

      // Client NutriCoaching
      case 'plan': 
        return <PlanDuJour />;
      case 'nutrition': 
        return <DietGenerator client={currentUser} />;
      case 'mon_extra': 
        return <MonExtra />;
      case 'mes_depenses': 
        return <MesDepenses />;
      case 'tracking': 
        return <Suivi />;
      case 'blood_test': 
        return <BloodTestAnalyzer />;
      case 'client_messages': 
        return <ClientMessages />;
      case 'courses': 
        return <ListeCourses />;
      case 'client_dashboard': 
        return <ClientDashboard />;
      case 'dashboard': 
        return <Dashboard />;

      // Shared
      case 'settings': 
        return <Parametres />;

      default: 
        return (
          <SportDashboard 
            onNavigateToTab={(tab) => setActiveTab(tab)} 
            onOpenNutritionWizard={() => setShowNutritionWizard(true)}
            onOpenNutriCoaching={() => {
              setCurrentApp('nutricoaching');
              setActiveTab('plan');
            }}
          />
        );
    }
  };

  const switchView = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;
    setSelectedClientId(null);
    setShowUnifiedOnboarding(false);
    viewAs(userId);
    enterApp(target);
  };

  const testBar = isStaffSession ? (
    <div className="fixed top-0 inset-x-0 z-[90] bg-amber-500 text-zinc-950 text-xs font-bold px-3 py-1.5 flex flex-wrap items-center justify-center gap-2 shadow-lg">
      {isTester && <span className="uppercase tracking-wider">Mode test</span>}
      <span>{viewingAs ? `Tu vois l'espace de ${currentUser.name}` : 'Voir comme :'}</span>
      <select
        value={viewingAs || ''}
        onChange={e => {
          const id = e.target.value;
          if (!id) {
            viewAs(null);
            setSelectedClientId(null);
            setShowUnifiedOnboarding(false);
            setCurrentApp('natif_body');
            setActiveTab('coach_dashboard');
            return;
          }
          switchView(id);
        }}
        className="bg-zinc-950 text-amber-300 rounded-md px-2 py-0.5 text-xs font-semibold max-w-[14rem]"
      >
        <option value="">{viewingAs ? '← Revenir à mon espace coach' : 'Choisir un adhérent…'}</option>
        {users.filter(u => u.role === 'client').map(u => (
          <option key={u.id} value={u.id}>{u.name}{u.email ? ` (${u.email})` : ''}</option>
        ))}
      </select>
    </div>
  ) : null;

  return (
    <>
      {errorBanner}
      {testBar}
      {testBar && <div className="h-8" />}
      <Layout 
        activeTab={selectedClient ? 'clients' : activeTab} 
        setActiveTab={(tab) => { 
          setSelectedClientId(null); 
          setActiveTab(tab); 
        }}
        currentApp={currentApp}
        setCurrentApp={handleAppChange}
        onLogout={() => {
          setIsAuthenticated(false);
          setCurrentApp('natif_body');
          setSelectedClientId(null);
          signOutUser();
        }}
      >
        {renderContent()}
      </Layout>

      {/* UNIFIED FIRST-LOGIN ONBOARDING (Welcome -> Natif Training -> Natif Food) */}
      {showUnifiedOnboarding && (
        <MemberOnboardingFlow
          user={currentUser}
          onComplete={() => {
            setShowUnifiedOnboarding(false);
            setCurrentApp('natif_body');
            setActiveTab('onboarding_preparation');
          }}
          onClose={() => setShowUnifiedOnboarding(false)}
        />
      )}

      {/* MODAL QUESTIONNAIRE NUTRITION (SignupWizard for existing client) */}
      {showNutritionWizard && (
        <div className="fixed inset-0 z-50 bg-zinc-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-5xl my-auto">
            <SignupWizard
              initialUser={currentUser}
              onComplete={() => {
                setShowNutritionWizard(false);
                if (activeTab === 'plan') {
                  setCurrentApp('natif_body');
                  setActiveTab('onboarding_preparation');
                }
              }}
              onCancel={() => setShowNutritionWizard(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

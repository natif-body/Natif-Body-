import React, { useState } from 'react';
import { 
  Dumbbell, 
  Utensils, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Sparkles, 
  AlertCircle, 
  Eye, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp,
  Flame,
  Calendar,
  Zap,
  Activity,
  UserCheck,
  Home
} from 'lucide-react';
import { User, SportQuestionnaireStatus, NutritionQuestionnaireStatus } from '../../types';
import { useAppContext } from '../../store/AppContext';
import { SportQuestionnaireModal } from '../../components/onboarding/SportQuestionnaireModal';
import { SignupWizard } from '../SignupWizard';

interface OnboardingPreparationScreenProps {
  user?: User;
  onNavigateToTab?: (tab: string) => void;
  onOpenNutriCoaching?: () => void;
  onContinueToDashboard?: () => void;
}

export const OnboardingPreparationScreen: React.FC<OnboardingPreparationScreenProps> = ({
  user: propUser,
  onNavigateToTab,
  onOpenNutriCoaching,
  onContinueToDashboard
}) => {
  const { currentUser, workoutPrograms } = useAppContext();
  const user = propUser || currentUser;
  const homeOutdoorProgram = user?.assignedHomeOutdoorProgramId
    ? workoutPrograms.find(p => p.id === user.assignedHomeOutdoorProgramId)
    : undefined;
  const [showSportModal, setShowSportModal] = useState(false);
  const [showNutriModal, setShowNutriModal] = useState(false);
  const [showBilanDetails, setShowBilanDetails] = useState(false);
  const [showSportAnswersModal, setShowSportAnswersModal] = useState(false);

  const sportStatus: SportQuestionnaireStatus = user?.sportQuestionnaireStatus || 'a_completer';
  const nutriStatus: NutritionQuestionnaireStatus = user?.nutritionQuestionnaireStatus || 'a_completer';

  // Calculate progress: 0/2, 1/2, 2/2
  const isSportDone = sportStatus === 'envoye' || sportStatus === 'en_preparation' || sportStatus === 'disponible';
  const isNutriDone = nutriStatus === 'envoye' || nutriStatus === 'en_validation' || nutriStatus === 'disponible';

  const completedStepsCount = (isSportDone ? 1 : 0) + (isNutriDone ? 1 : 0);

  const getSportBadge = () => {
    switch (sportStatus) {
      case 'disponible':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Programme disponible</span>;
      case 'en_preparation':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">En cours de préparation</span>;
      case 'envoye':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">Envoyé au coach</span>;
      case 'en_cours':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">En cours</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-zinc-800 text-zinc-400 border border-zinc-700">À compléter</span>;
    }
  };

  const getNutriBadge = () => {
    switch (nutriStatus) {
      case 'disponible':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Plan disponible</span>;
      case 'en_validation':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">En cours de validation</span>;
      case 'envoye':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">Envoyé</span>;
      case 'en_cours':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">En cours</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-zinc-800 text-zinc-400 border border-zinc-700">À compléter</span>;
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-between max-w-5xl mx-auto px-4 py-8">
      
      {/* HEADER WITH TITLE & AVANCEMENT */}
      <div className="space-y-6 text-center max-w-3xl mx-auto mb-8">
        
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>Première connexion • Adhérent Natif Body</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Finalisons ton accompagnement
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Complète ces deux étapes pour permettre à ton coach de préparer ton programme sportif et ton plan nutritionnel.
          </p>
        </div>

        {/* PROGRESS BAR 0/2, 1/2, 2/2 */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 max-w-md mx-auto shadow-lg">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-zinc-400 uppercase tracking-wider">Avancement global</span>
            <span className={`text-sm font-black ${completedStepsCount === 2 ? 'text-emerald-400' : 'text-zinc-200'}`}>
              {completedStepsCount} étape{completedStepsCount > 1 ? 's' : ''} sur 2
            </span>
          </div>

          <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden flex">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500 rounded-full"
              style={{ width: `${(completedStepsCount / 2) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-2">
            <span className={isSportDone ? 'text-emerald-400 font-semibold flex items-center gap-1' : ''}>
              {isSportDone && <CheckCircle2 className="w-3 h-3 inline" />} 1. Programme sportif
            </span>
            <span className={isNutriDone ? 'text-emerald-400 font-semibold flex items-center gap-1' : ''}>
              {isNutriDone && <CheckCircle2 className="w-3 h-3 inline" />} 2. Plan Natif Food
            </span>
          </div>
        </div>

      </div>

      {/* 2 MAIN CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        
        {/* CARD 1: Préparer mon programme sportif */}
        <div className={`relative bg-zinc-900/70 border-2 rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 shadow-xl ${
          sportStatus === 'disponible' 
            ? 'border-emerald-500/60 bg-emerald-950/10' 
            : isSportDone 
              ? 'border-sky-500/40 bg-zinc-900/90' 
              : 'border-zinc-800 hover:border-emerald-500/40'
        }`}>
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <Dumbbell className="w-6 h-6" />
              </div>
              {getSportBadge()}
            </div>

            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
              Étape 1 • Entraînement en club
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-2">
              Préparer mon programme sportif
            </h3>
            
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-4">
              Indiquez la durée de vos séances, vos préférences d’exercices, vos créneaux prioritaires et vos repères de force. Vos réponses permettront au coach de construire vos séances sur-mesure.
            </p>

            <ul className="space-y-2 text-xs text-zinc-400 bg-zinc-950/50 p-3.5 rounded-2xl border border-zinc-800/80 mb-5">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Organisation : durée, lieu et jours d'entraînement</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Expérience, machines préférées & exercices refusés</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Confirmation de sécurité & éventuelles douleurs</span>
              </li>
            </ul>

            {user.sportQuestionnaire && (
              <div className="mb-4 text-xs bg-zinc-900 border border-zinc-800 p-3 rounded-xl flex items-center justify-between text-zinc-300">
                <span>Dernière sauvegarde : {user.sportQuestionnaire.lastSavedAt || 'Récemment'}</span>
                <button
                  onClick={() => setShowSportAnswersModal(true)}
                  className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Consulter</span>
                </button>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-zinc-800/80">
            {sportStatus === 'disponible' ? (
              <button
                onClick={() => {
                  if (onNavigateToTab) onNavigateToTab('sport_dashboard');
                }}
                className="w-full py-4 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25"
              >
                <span>Accéder à mes séances de sport</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : isSportDone ? (
              <div className="space-y-2">
                <div className="bg-sky-500/10 border border-sky-500/20 rounded-xl p-3 text-xs text-sky-300 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-sky-400 flex-shrink-0" />
                  <span>Informations transmises au coach. Programme en cours d'élaboration.</span>
                </div>
                <button
                  onClick={() => setShowSportModal(true)}
                  className="w-full py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <span>Modifier ou revoir mes réponses</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSportModal(true)}
                className="w-full py-4 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 hover:scale-[1.01]"
              >
                <span>{sportStatus === 'en_cours' ? 'Continuer mon questionnaire sportif' : 'Compléter mon questionnaire sportif'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* CARD 2: Préparer mon plan NutriCoaching */}
        <div className={`relative bg-zinc-900/70 border-2 rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 shadow-xl ${
          nutriStatus === 'disponible' 
            ? 'border-emerald-500/60 bg-emerald-950/10' 
            : isNutriDone 
              ? 'border-sky-500/40 bg-zinc-900/90' 
              : 'border-zinc-800 hover:border-emerald-500/40'
        }`}>
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <Utensils className="w-6 h-6" />
              </div>
              {getNutriBadge()}
            </div>

            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
              Étape 2 • Nutrition & Métabolisme
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-2">
              Préparer mon plan Natif Food
            </h3>
            
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-4">
              Précisez vos habitudes alimentaires, vos aliments préférés, vos aliments à bannir et vos horaires de repas. Le plan est calculé avec précision puis validé par votre coach.
            </p>

            <ul className="space-y-2 text-xs text-zinc-400 bg-zinc-950/50 p-3.5 rounded-2xl border border-zinc-800/80 mb-5">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Calcul personnalisé des calories et macros d'entraînement</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Sélection de vos sources de protéines, féculents et lipides</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Génération des repas Training & Repos sur-mesure</span>
              </li>
            </ul>

            {user.settings?.baseKcal && (
              <div className="mb-4 text-xs bg-zinc-900 border border-zinc-800 p-3 rounded-xl flex items-center justify-between text-zinc-300">
                <span>Cible calculée : {user.settings.baseKcal} kcal ({user.settings.proteinTarget}g prot)</span>
                <span className="text-emerald-400 font-bold text-[11px]">Enregistré</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-zinc-800/80">
            {nutriStatus === 'disponible' ? (
              <button
                onClick={() => {
                  if (onOpenNutriCoaching) onOpenNutriCoaching();
                }}
                className="w-full py-4 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25"
              >
                <span>Accéder à mon plan nutritionnel</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : isNutriDone ? (
              <div className="space-y-2">
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-300 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>Merci d'avoir validé votre questionnaire ! Votre coach va maintenant vérifier et valider votre plan alimentaire Natif Food.</span>
                </div>
                <button
                  onClick={() => setShowNutriModal(true)}
                  className="w-full py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <span>Revoir mon questionnaire Natif Food</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowNutriModal(true)}
                className="w-full py-4 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 hover:scale-[1.01]"
              >
                <span>{nutriStatus === 'en_cours' ? 'Continuer mon questionnaire Natif Food' : 'Compléter mon questionnaire Natif Food'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

      </div>

      {/* BONUS HOME & OUTDOOR PROGRAM READY BANNER */}
      {homeOutdoorProgram && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-3xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">
                Déjà disponible • Option Domicile & Extérieur
              </span>
              <h4 className="text-base font-black text-white mt-0.5">{homeOutdoorProgram.title}</h4>
              <p className="text-xs text-zinc-300 mt-0.5">
                En attendant la validation de ton programme au club, tes séances complémentaires sans matériel sont déjà accessibles dans ton espace !
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (onContinueToDashboard) onContinueToDashboard();
              else if (onNavigateToTab) onNavigateToTab('sport_dashboard');
            }}
            className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs transition-all shrink-0 flex items-center gap-1.5"
          >
            <span>Voir mes séances bonus</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ACCORDION BILAN DE FORME INITIAL (Ne jamais redemander les infos) */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 mb-8">
        <button
          onClick={() => setShowBilanDetails(!showBilanDetails)}
          className="w-full flex items-center justify-between text-left text-xs font-bold text-zinc-300 hover:text-white transition-colors"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Consulter les données de ton Bilan de Forme initial</span>
          </div>
          {showBilanDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showBilanDetails && user.bilanDeForme && (
          <div className="mt-4 pt-4 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800/80">
              <span className="text-zinc-500 block text-[10px] uppercase font-bold">Objectif prioritaire</span>
              <span className="text-white font-semibold">{user.bilanDeForme.objectifPrioritaire || 'Remise en forme'}</span>
            </div>
            <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800/80">
              <span className="text-zinc-500 block text-[10px] uppercase font-bold">Condition physique déclarée</span>
              <span className="text-white font-semibold">{user.bilanDeForme.conditionPhysique}</span>
            </div>
            <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800/80">
              <span className="text-zinc-500 block text-[10px] uppercase font-bold">Fréquence souhaitée</span>
              <span className="text-white font-semibold">{user.bilanDeForme.frequenceHebdo || 3} séances / semaine</span>
            </div>
            <div className="sm:col-span-2 md:col-span-3 bg-zinc-900 p-3 rounded-xl border border-zinc-800/80">
              <span className="text-zinc-500 block text-[10px] uppercase font-bold">Contraintes physiques</span>
              <span className="text-zinc-200">
                {user.bilanDeForme.aucuneContrainte 
                  ? 'Aucune contrainte déclarée' 
                  : (user.bilanDeForme.contraintesPhysiquesDetails || 'Signalées')}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* WAITING DASHBOARD STATUS BANNER IF BOTH QUESTIONNAIRES COMPLETED */}
      {completedStepsCount === 2 && (
        <div className="bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-emerald-950/40 border border-emerald-500/30 rounded-3xl p-6 text-center space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">Tes deux questionnaires sont bien transmis !</h3>
            <p className="text-xs text-zinc-300 max-w-lg mx-auto mt-1">
              Ton coach est en train de préparer ton programme sportif et ton plan nutritionnel. Dès qu'un module est validé, il sera débloqué immédiatement.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto text-xs">
            <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800 flex items-center justify-between">
              <span className="text-zinc-400">Programme sportif</span>
              <span className={`font-bold ${sportStatus === 'disponible' ? 'text-emerald-400' : 'text-amber-400'}`}>
                {sportStatus === 'disponible' ? 'Disponible' : 'En cours de préparation'}
              </span>
            </div>
            <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-800 flex items-center justify-between">
              <span className="text-zinc-400">Plan Natif Food</span>
              <span className={`font-bold ${nutriStatus === 'disponible' ? 'text-emerald-400' : 'text-amber-400'}`}>
                {nutriStatus === 'disponible' ? 'Disponible' : 'En cours de validation'}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                if (onContinueToDashboard) {
                  onContinueToDashboard();
                } else if (onNavigateToTab) {
                  onNavigateToTab('sport_dashboard');
                }
              }}
              className="py-3 px-6 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-colors inline-flex items-center gap-2"
            >
              <span>Accéder à mon tableau de bord membre</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* SPORT QUESTIONNAIRE MODAL */}
      {showSportModal && (
        <SportQuestionnaireModal
          user={user}
          onClose={() => setShowSportModal(false)}
        />
      )}

      {/* NUTRICHOACHING QUESTIONNAIRE (SignupWizard reusing existing flow without recreation) */}
      {showNutriModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-5xl my-auto">
            <SignupWizard
              initialUser={user}
              onComplete={() => {
                setShowNutriModal(false);
              }}
              onCancel={() => setShowNutriModal(false)}
            />
          </div>
        </div>
      )}

      {/* SPORT ANSWERS REVIEW MODAL */}
      {showSportAnswersModal && user.sportQuestionnaire && (
        <div className="fixed inset-0 z-50 bg-zinc-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-xl w-full shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-emerald-400" />
                <span>Mes réponses au questionnaire sportif</span>
              </h3>
              <button 
                onClick={() => setShowSportAnswersModal(false)}
                className="text-zinc-400 hover:text-white text-xs font-bold"
              >
                Fermer
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <span className="text-zinc-500 block font-bold text-[10px] uppercase">Durée & Lieu</span>
                <span className="text-white font-medium">{user.sportQuestionnaire.dureeSeance} • {user.sportQuestionnaire.lieuEntrainement}</span>
              </div>
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <span className="text-zinc-500 block font-bold text-[10px] uppercase">Jours d'entraînement privilégiés</span>
                <span className="text-white font-medium">{user.sportQuestionnaire.joursPrivilegies?.join(', ') || 'Non précisé'}</span>
              </div>
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <span className="text-zinc-500 block font-bold text-[10px] uppercase">Expérience & Machines</span>
                <span className="text-white font-medium">{user.sportQuestionnaire.pratiqueMusculation} • Matériel : {user.sportQuestionnaire.appareilsPreferes?.join(', ')}</span>
              </div>
              {user.sportQuestionnaire.exercicesRefuses && (
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                  <span className="text-zinc-500 block font-bold text-[10px] uppercase">Exercices refusés / évités</span>
                  <span className="text-amber-300 font-medium">{user.sportQuestionnaire.exercicesRefuses}</span>
                </div>
              )}
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <span className="text-zinc-500 block font-bold text-[10px] uppercase">Confirmation de santé</span>
                <span className="text-white font-medium">
                  {user.sportQuestionnaire.contraintesExactes 
                    ? 'Informations de santé conformes' 
                    : `Nouvelles contraintes : ${user.sportQuestionnaire.nouvellesContraintesDetails || 'Signalées'}`}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowSportAnswersModal(false);
                setShowSportModal(true);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-xs font-bold transition-colors"
            >
              Modifier mes réponses
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

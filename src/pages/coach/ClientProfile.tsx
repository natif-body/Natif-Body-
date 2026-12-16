import { getWeeklyWeightHistory } from "../../lib/calculations";
import { DietGenerator } from "../../components/DietGenerator";
import { PlanDuJour } from '../PlanDuJour';
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../store/AppContext';
import { autoBalancePlan } from '../../lib/calculations';
import { User, HistoryLog, Message } from '../../types';
import { getProgramSessions } from '../../data/sportsData';
import { 
  User as UserIcon, 
  MessageSquare, 
  History, 
  Activity, 
  Lock,
  Unlock,
  Dumbbell, 
  Zap, 
  Wand2, 
  Loader2, 
  CheckCircle2, 
  Pizza, 
  Crosshair, 
  Settings2, 
  Brain, 
  Trash2, 
  Utensils, 
  X, 
  AlertTriangle,
  Trophy,
  Check,
  Clock,
  ChevronRight,
  Calendar,
  ShieldCheck,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  RefreshCw,
  Edit3,
  Apple,
  Home,
  KeyRound,
  Heart
} from 'lucide-react';

interface Props {
  client: User;
  onBack: () => void;
}


const CheckInsList = ({ clientId }: { clientId: string }) => {
  const { checkIns } = useAppContext();
  const clientCheckIns = checkIns?.filter(c => c.clientId === clientId).sort((a,b) => b.date.localeCompare(a.date)) || [];
  
  if (clientCheckIns.length === 0) {
    return <div className="text-zinc-500 italic">Aucun check-in enregistré.</div>;
  }
  
  return (
    <>
      {clientCheckIns.map(checkIn => (
        <div key={checkIn.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-zinc-100 text-lg">{checkIn.date}</h4>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <span className="text-xs text-zinc-400 block mb-1">Moyenne Semaine</span>
              <span className="text-lg font-bold text-emerald-400">{checkIn.weight} kg</span>
            </div>
            {checkIn.waist !== undefined && (
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <span className="text-xs text-zinc-400 block mb-1">Tour de taille</span>
                <span className="text-lg font-bold text-emerald-400">{checkIn.waist} cm</span>
              </div>
            )}
            {checkIn.bodyFat !== undefined && (
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <span className="text-xs text-zinc-400 block mb-1">Masse grasse</span>
                <span className="text-lg font-bold text-emerald-400">{checkIn.bodyFat}%</span>
              </div>
            )}
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              <span className="text-xs text-zinc-400 block mb-1">Adhérence</span>
              <span className="text-lg font-bold text-emerald-400">{checkIn.adherence}%</span>
            </div>
          </div>
          {checkIn.notes && (
            <div>
               <h5 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Notes & Ressentis</h5>
               <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-sm text-zinc-300">
                 {checkIn.notes}
               </div>
            </div>
          )}
        </div>
      ))}
    </>
  );
};


const EcartsList = ({ clientId }: { clientId: string }) => {
  const { tracking } = useAppContext();
  const clientTracking = tracking?.filter(t => t.clientId === clientId).sort((a,b) => b.date.localeCompare(a.date)) || [];
  
  const allEcarts = [];
  clientTracking.forEach(track => {
    if (track.freeMeals && track.freeMeals.length > 0) {
      track.freeMeals.forEach(fm => {
        allEcarts.push({ date: track.date, ...fm });
      });
    }
  });

  if (allEcarts.length === 0) {
    return <div className="text-zinc-500 italic mb-8">Aucun écart alimentaire déclaré.</div>;
  }

  return (
    <div className="mb-8">
      <h3 className="text-xl font-bold text-zinc-50 border-b border-zinc-800 pb-2 mb-4 flex items-center">
        <Pizza className="w-5 h-5 mr-2 text-amber-500" /> Écarts Alimentaires
      </h3>
      <div className="space-y-3">
        {allEcarts.map((ecart, idx) => (
          <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex justify-between items-start">
            <div>
              <span className="font-bold text-zinc-100">{ecart.mealName}</span>
              {ecart.description && <p className="text-sm text-zinc-400 mt-1">{ecart.description}</p>}
            </div>
            <span className="text-xs text-zinc-500 font-mono bg-zinc-950 px-2 py-1 rounded">{ecart.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const WeeklyHistoryList = ({ clientId }: { clientId: string }) => {
  const { tracking } = useAppContext();
  const clientTracking = tracking?.filter(t => t.clientId === clientId) || [];
  const weeklyHistory = React.useMemo(() => getWeeklyWeightHistory(clientTracking), [clientTracking]);
  
  if (weeklyHistory.length === 0) {
    return <div className="text-zinc-500 italic">Aucun historique enregistré.</div>;
  }
  
  return (
    <div className="space-y-4">
      {weeklyHistory.map((week, idx) => (
        <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-sm">
           <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4 gap-4">
             <div>
               <span className="font-bold text-zinc-100 block text-lg">{week.label}</span>
               <div className="flex gap-4 mt-2">
                 <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                    <span className="text-xs text-zinc-500 block uppercase tracking-wider">Poids Moyen</span>
                    <span className="text-emerald-400 font-bold">{week.avgWeight !== null ? `${week.avgWeight} kg` : '--'}</span>
                    {week.weighInCount > 0 && <span className="text-xs text-zinc-500 ml-2">({week.weighInCount} pesées)</span>}
                 </div>
                 <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                    <span className="text-xs text-zinc-500 block uppercase tracking-wider">Évolution</span>
                    <span className={`font-bold ${week.evolution && week.evolution > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {week.evolution !== null ? (week.evolution > 0 ? `+${week.evolution} kg` : `${week.evolution} kg`) : '--'}
                    </span>
                 </div>
                 <div className="bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                    <span className="text-xs text-zinc-500 block uppercase tracking-wider">Tour de taille</span>
                    <span className="text-zinc-100 font-bold">{week.waist !== null ? `${week.waist} cm` : '--'}</span>
                 </div>
               </div>
             </div>
           </div>
           
           {week.photos && (week.photos.face || week.photos.profil || week.photos.dos) && (
             <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-zinc-800/50">
               {week.photos.face && (
                 <div className="text-center">
                   <div className="text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">Face</div>
                   <img src={week.photos.face} className="w-full aspect-[3/4] object-cover rounded-xl border border-zinc-700 shadow-md" />
                 </div>
               )}
               {week.photos.profil && (
                 <div className="text-center">
                   <div className="text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">Profil</div>
                   <img src={week.photos.profil} className="w-full aspect-[3/4] object-cover rounded-xl border border-zinc-700 shadow-md" />
                 </div>
               )}
               {week.photos.dos && (
                 <div className="text-center">
                   <div className="text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">Dos</div>
                   <img src={week.photos.dos} className="w-full aspect-[3/4] object-cover rounded-xl border border-zinc-700 shadow-md" />
                 </div>
               )}
             </div>
           )}
        </div>
      ))}
    </div>
  );
};


const getObjectiveDisplay = (client: any, settings: any) => {
  if (client.objective) {
    const base = client.objective === 'sèche' ? 'Sèche' : (client.objective === 'prise_de_masse' ? 'Prise de masse' : 'Maintien');
    return `${base} ${client.objectiveDetails ? '(' + client.objectiveDetails + ')' : ''}`.trim();
  }
  const intensity = settings?.dietIntensity;
  if (intensity) {
    if (intensity === 'tres_peu_restrictive') return 'Sèche (Très peu restrictive)';
    if (intensity === 'moderee') return 'Sèche (Modérée)';
    if (intensity === 'tres_restrictive') return 'Sèche (Très restrictive)';
    if (intensity === 'maintien_strict') return 'Maintien calorique';
    if (intensity === 'pm_legere') return 'Prise de masse (Légère)';
    if (intensity === 'pm_intense') return 'Prise de masse (Intense)';
  }
  if (client.objective) {
    const base = client.objective === 'sèche' ? 'Sèche' : (client.objective === 'prise_de_masse' ? 'Prise de masse' : 'Maintien');
    return `${base} ${client.objectiveDetails ? '(' + client.objectiveDetails + ')' : ''}`.trim();
  }
  return 'Non défini';
};

export const ClientProfile: React.FC<Props> = ({ client, onBack }) => {
  const { 
    currentUser,
    history, 
    messages, 
    addMessage,
    settings, 
    updateUser, 
    updateSettings, 
    foods, 
    prepMyMeals, 
    mealPlans, 
    updateMealPlan, 
    tracking, 
    users, 
    addNotification, 
    validateAndSendNutriPlan,
    deleteUser,
    removeUserNatifFood,
    activateUserNatifFood,
    removeUserNatifTraining,
    activateUserNatifTraining,
    exercises,
    workoutPrograms,
    workoutLogs,
    personalRecords,
    assignProgramToUser,
    validateAndSendSportProgram,
    clearPainAlert
  } = useAppContext();
  const currentClient = users.find(u => u.id === client.id) || client;
  const clientSettings = currentClient.settings || settings;
  const clubPrograms = (workoutPrograms || []).filter(p => p.programLocation !== 'domicile_exterieur');
  const homeOutdoorPrograms = (workoutPrograms || []).filter(p => p.programLocation === 'domicile_exterieur');
  const handleUpdateSettings = (updates: Partial<any>) => {
    updateUser(currentClient.id, { settings: { ...clientSettings, ...updates } });
  };
  const [clientObjective, setClientObjective] = useState(currentClient.objective || 'sèche');
  const [clientObjectiveDetails, setClientObjectiveDetails] = useState(currentClient.objectiveDetails || '');
  const [activeTab, setActiveTab] = useState<'resume' | 'training' | 'nutrition' | 'suivi' | 'historique' | 'messages' | 'ia'>('resume');
  const [showToastAlert, setShowToastAlert] = useState(false);
  const [toastMessage, setToastMessage] = useState('Plan synchronisé');
  const [isCalculatingMacros, setIsCalculatingMacros] = useState(false);
  const [syncPopupInfo, setSyncPopupInfo] = useState<{ kcal: number; protein: number; carbs: number; fats: number } | null>(null);
  const [showManageModulesModal, setShowManageModulesModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [messageInput, setMessageInput] = useState('');

  // Natif Training states
  const [chosenProgramId, setChosenProgramId] = useState<string>(currentClient.assignedProgramId || clubPrograms[0]?.id || '');
  const [chosenHomeProgramId, setChosenHomeProgramId] = useState<string>(currentClient.assignedHomeOutdoorProgramId || '');
  const [sportCoachNotes, setSportCoachNotes] = useState<string>(currentClient.sportCoachNotes || '');
  const [sportValidationSuccess, setSportValidationSuccess] = useState<boolean>(false);

  useEffect(() => {
    setClientObjective(currentClient.objective || 'sèche');
    setClientObjectiveDetails(currentClient.objectiveDetails || '');
    setChosenProgramId(currentClient.assignedProgramId || clubPrograms[0]?.id || '');
    setChosenHomeProgramId(currentClient.assignedHomeOutdoorProgramId || '');
    setSportCoachNotes(currentClient.sportCoachNotes || '');
  }, [currentClient.id, currentClient.objective, currentClient.objectiveDetails, currentClient.assignedProgramId, currentClient.assignedHomeOutdoorProgramId, currentClient.sportCoachNotes, workoutPrograms]);

  // Natif Food sub-navigation (Plan du jour / Générateur)
  const [nutritionSubTab, setNutritionSubTab] = useState<'plan' | 'generator'>('plan');

  const showToast = (msg: string = 'Plan synchronisé') => {
    setToastMessage(msg);
    setShowToastAlert(true);
    setTimeout(() => setShowToastAlert(false), 3000);
  };

  const syncAllPlans = (overrideSettings?: any, msg: string = 'Plan synchronisé') => {
    const effSettings = overrideSettings || clientSettings;
    const allowedIds = effSettings.allowedFoodIds || foods.map(f => f.id);
    const userPmmIds: string[] = effSettings.allowedPmmIds || [];
    const effectivePmmId = userPmmIds.length > 0 ? userPmmIds[0] : 'sans_pmm';

    const clientPlans = mealPlans.filter(p => p.clientId === currentClient.id);
    const planTemplates = clientPlans.length > 0
      ? clientPlans
      : (['Training', 'Repos'] as const).map(dayType => ({
          id: `mp_${currentClient.id}_${dayType}_${effectivePmmId}`,
          clientId: currentClient.id,
          dayType,
          prepMyMealId: effectivePmmId,
          pmmDistribution: effSettings.pmmDistribution || 'midi_soir',
          wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0,
          painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0,
          huileOliveG: 0, omega3Dose: 1
        }));

    planTemplates.forEach(plan => {
      const optimized = autoBalancePlan(
        plan as any,
        effSettings.baseKcal,
        effSettings.proteinTarget,
        effSettings.carbsTarget || 0,
        effSettings.fatsTarget || 0,
        allowedIds,
        foods,
        prepMyMeals,
        effSettings
      );
      updateMealPlan(plan.id, optimized);
    });
    showToast(msg);
  };

  const handleKcalChange = (kcal: number) => {
    const weight = clientSettings.weightKg || 80;
    let p = clientSettings.proteinTarget || Math.round(weight * 2.2);
    let f = clientSettings.fatsTarget || Math.round(weight * 1);
    let c = Math.round((kcal - (p * 4) - (f * 9)) / 4);

    if (c < 0) {
      p = Math.round((kcal * 0.3) / 4);
      f = Math.round((kcal * 0.3) / 9);
      c = Math.round((kcal * 0.4) / 4);
    }

    const nextSettings = {
      ...clientSettings,
      baseKcal: kcal,
      proteinTarget: p,
      fatsTarget: f,
      carbsTarget: c
    };
    updateUser(currentClient.id, { settings: nextSettings });
    syncAllPlans(nextSettings, 'Cibles & plan synchronisés');
  };

  const clientHistory = history.filter(h => h.clientId === currentClient.id);
  const clientMessages = messages.filter(m => m.clientId === currentClient.id);

  // Macros Calculation
  const proteinKcal = (clientSettings.proteinTarget || 0) * 4;
  const carbsKcal = (clientSettings.carbsTarget || 0) * 4;
  const fatsKcal = (clientSettings.fatsTarget || 0) * 9;
  const totalMacroKcal = proteinKcal + carbsKcal + fatsKcal;
  
  let proteinPercent = totalMacroKcal > 0 ? Math.round((proteinKcal / totalMacroKcal) * 100) : 0;
  let carbsPercent = totalMacroKcal > 0 ? Math.round((carbsKcal / totalMacroKcal) * 100) : 0;
  let fatsPercent = totalMacroKcal > 0 ? Math.round((fatsKcal / totalMacroKcal) * 100) : 0;

  if (totalMacroKcal > 0) {
    const diff = 100 - (proteinPercent + carbsPercent + fatsPercent);
    if (diff !== 0) {
      const max = Math.max(proteinKcal, carbsKcal, fatsKcal);
      if (max === proteinKcal) proteinPercent += diff;
      else if (max === carbsKcal) carbsPercent += diff;
      else fatsPercent += diff;
    }
  }


  return (
    <div className="space-y-6 relative">
      {showToastAlert && (
        <div className="fixed bottom-6 right-6 bg-emerald-500 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center z-50 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 mr-2 shrink-0" />
          <span className="text-sm font-bold">{toastMessage}</span>
        </div>
      )}

      {/* POP-UP PLAN SYNCHRONISÉ SUITE AU CALCUL AUTO */}
      {syncPopupInfo && (
        <div className="fixed top-6 right-6 z-50 max-w-sm w-full bg-zinc-900 border-2 border-emerald-500/60 rounded-2xl p-4 shadow-2xl shadow-emerald-950/60 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black text-white">Plan synchronisé</h4>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Les objectifs calculés ont été appliqués automatiquement au plan alimentaire.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {syncPopupInfo.kcal} kcal
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-200">
                    {syncPopupInfo.protein}g P
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300">
                    {syncPopupInfo.carbs}g G
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300">
                    {syncPopupInfo.fats}g L
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSyncPopupInfo(null)}
              className="text-zinc-500 hover:text-zinc-200 p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button onClick={onBack} className="text-zinc-400 hover:text-zinc-50 transition-colors text-sm font-medium">
            &larr; Retour aux clients
          </button>
        </div>
      </div>

      {(currentClient.hasNatifFood === false && currentClient.hasNutriCoaching === false) && (
        currentClient.nutritionQuestionnaireStatus === 'a_completer' ? (
          <div className="bg-sky-500/10 border border-sky-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-sky-200">
              <Utensils className="w-4 h-4 text-sky-400 shrink-0" />
              <span>
                <strong>Natif Food (activation automatique à la connexion) :</strong> Dès que {currentClient.name} se connectera, Natif Food s'activera automatiquement avec son questionnaire nutritionnel.
              </span>
            </div>
            <button
              onClick={() => {
                activateUserNatifFood(currentClient.id);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shrink-0"
            >
              Activer manuellement
            </button>
          </div>
        ) : (
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-zinc-300">
              <Utensils className="w-4 h-4 text-zinc-500 shrink-0" />
              <span>
                <strong>Module Natif Food désactivé :</strong> Cet adhérent n'a pas accès au plan alimentaire et son plan a été réinitialisé.
              </span>
            </div>
            <button
              onClick={() => {
                activateUserNatifFood(currentClient.id);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shrink-0"
            >
              Activer Natif Food
            </button>
          </div>
        )
      )}

      {(currentClient.hasNatifTraining === false && currentClient.hasNatifBody === false) && (
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-zinc-300">
            <Dumbbell className="w-4 h-4 text-zinc-500 shrink-0" />
            <span>
              <strong>Module Natif Training désactivé :</strong> Cet adhérent n'a pas accès aux programmes d'entraînement.
            </span>
          </div>
          <button
            onClick={() => {
              activateUserNatifTraining(currentClient.id);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shrink-0"
          >
            Activer Natif Training
          </button>
        </div>
      )}

      {(currentClient.hasNatifTraining !== false && currentClient.hasNatifBody !== false) && (
        (currentClient.sportQuestionnaireStatus === 'envoye' ||
          (currentClient.sportProgramStatus === 'a_preparer' &&
            currentClient.sportQuestionnaireStatus !== 'a_completer' &&
            currentClient.sportQuestionnaireStatus !== 'en_cours')) ? (
          <div className="bg-amber-500/10 border-2 border-amber-500/30 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4">
            <div>
              <h3 className="text-lg font-bold text-amber-400 mb-1 flex items-center">
                <span className="w-2.5 h-2.5 bg-amber-400 rounded-full mr-2 animate-pulse"></span>
                Programme Natif Training en attente de validation
              </h3>
              <p className="text-amber-300/80 text-sm font-medium">
                {currentClient.name} a envoyé son questionnaire sportif. Consultez ses réponses, choisissez son programme club (et son option domicile / extérieur) puis validez.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('training')}
              className="shrink-0 bg-amber-500 hover:bg-amber-400 text-amber-950 font-black px-6 py-3.5 rounded-xl transition-all flex items-center shadow-lg shadow-amber-500/20 hover:scale-[1.01]"
            >
              <Dumbbell className="w-5 h-5 mr-2" />
              Choisir &amp; valider le programme
            </button>
          </div>
        ) : (currentClient.sportQuestionnaireStatus === 'a_completer' || currentClient.sportQuestionnaireStatus === 'en_cours') ? (
          <div className="bg-sky-500/10 border border-sky-500/30 rounded-2xl p-4 flex items-center gap-3 text-sky-300 text-xs font-medium">
            <Dumbbell className="w-4 h-4 text-sky-400 shrink-0" />
            <span>
              <strong>Questionnaire Natif Training en attente :</strong> L'adhérent le complétera automatiquement dès sa première connexion.
            </span>
          </div>
        ) : null
      )}

      {(currentClient.hasNatifFood !== false && currentClient.hasNutriCoaching !== false) && (
        (currentClient.nutritionQuestionnaireStatus === 'envoye' ||
          currentClient.nutritionQuestionnaireStatus === 'en_validation' ||
          (currentClient.status === 'pending' && Boolean(currentClient.settings?.baseKcal))) ? (
          <div className="bg-amber-500/10 border-2 border-amber-500/30 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4">
            <div>
              <h3 className="text-lg font-bold text-amber-500 mb-1 flex items-center">
                <span className="w-2.5 h-2.5 bg-amber-500 rounded-full mr-2 animate-pulse"></span>
                Plan nutritionnel Natif Food en attente de validation
              </h3>
              <p className="text-amber-400/80 text-sm font-medium">
                {currentClient.name} a validé son questionnaire Natif Food. Vérifiez les paramètres caloriques, la répartition des macros et les repas générés, puis validez pour débloquer son plan.
              </p>
            </div>
            <button
              onClick={() => {
                validateAndSendNutriPlan(currentClient.id);
              }}
              className="shrink-0 bg-amber-500 hover:bg-amber-400 text-amber-950 font-black px-6 py-3.5 rounded-xl transition-all flex items-center shadow-lg shadow-amber-500/20 hover:scale-[1.01]"
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Valider et envoyer le plan nutritionnel
            </button>
          </div>
        ) : (currentClient.nutritionQuestionnaireStatus === 'a_completer' || currentClient.nutritionQuestionnaireStatus === 'en_cours') ? (
          <div className="bg-sky-500/10 border border-sky-500/30 rounded-2xl p-4 flex items-center gap-3 text-sky-300 text-xs font-medium">
            <Utensils className="w-4 h-4 text-sky-400 shrink-0" />
            <span>
              <strong>Questionnaire Natif Food en attente :</strong> L'adhérent le finalisera dans son parcours d'accueil.
            </span>
          </div>
        ) : currentClient.nutritionQuestionnaireStatus === 'disponible' ? (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between gap-4 text-emerald-400 text-xs font-bold">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Plan nutritionnel Natif Food validé et disponible sur l'application de l'adhérent.</span>
            </div>
          </div>
        ) : null
      )}

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        {/* Header Fiche Client */}
        <div className="p-6 bg-zinc-950 border-b border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center">
              <UserIcon className="w-8 h-8 text-zinc-500" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-bold text-zinc-50">{currentClient.name}</h2>
                <div className="flex items-center gap-1.5">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                    currentClient.hasNatifFood !== false && currentClient.hasNutriCoaching !== false
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                  }`}>
                    <Apple className="w-3 h-3" />
                    Natif Food : {currentClient.hasNatifFood !== false && currentClient.hasNutriCoaching !== false ? 'Actif' : 'Désactivé'}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                    currentClient.hasNatifTraining !== false && currentClient.hasNatifBody !== false
                      ? 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                      : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                  }`}>
                    <Dumbbell className="w-3 h-3" />
                    Natif Training : {currentClient.hasNatifTraining !== false && currentClient.hasNatifBody !== false ? 'Actif' : 'Désactivé'}
                  </span>
                </div>
              </div>
              <div className="text-sm text-emerald-500 font-medium uppercase tracking-wider">
                Objectif : {getObjectiveDisplay(currentClient, clientSettings)}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
                {currentClient.email && (
                  <span className="inline-flex items-center gap-1.5 text-xs bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-lg text-zinc-300 font-mono">
                    <Mail className="w-3.5 h-3.5 text-zinc-500" />
                    {currentClient.email}
                  </span>
                )}
                {currentClient.pin && (
                  <span className="inline-flex items-center gap-1.5 text-xs bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-lg text-emerald-300 font-mono font-bold">
                    <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                    PIN : {currentClient.pin}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button 
              type="button"
              onClick={() => setShowManageModulesModal(true)}
              className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Settings2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Gérer les modules</span>
            </button>
            <button 
              type="button"
              onClick={() => setShowPermissionsModal(true)}
              className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-bold rounded-xl transition-colors flex items-center"
            >
              <Lock className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
              Permissions
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab('messages')}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors flex items-center"
            >
              <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
              Message
            </button>
            <button 
              type="button"
              onClick={() => setShowDeleteConfirmModal(true)}
              className="px-3.5 py-2 bg-red-950/40 hover:bg-red-900/60 border border-red-500/40 text-red-300 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
              title="Supprimer définitivement cet adhérent"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" />
              <span>Supprimer profil</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-800 overflow-x-auto">
          {[
            { id: 'resume', label: 'Général & Profil', icon: UserIcon },
            { 
              id: 'training', 
              label: 'Entraînement (Natif Training)', 
              icon: Dumbbell,
              badge: currentClient.painAlert ? 'Douleur' : (currentClient.sportProgramStatus === 'a_preparer' || currentClient.sportQuestionnaireStatus === 'envoye') ? 'À préparer' : undefined,
              badgeColor: currentClient.painAlert ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
            },
            { 
              id: 'nutrition', 
              label: 'Nutrition (Natif Food)', 
              icon: Utensils,
              badge: (currentClient.status === 'pending' || currentClient.nutritionQuestionnaireStatus === 'envoye') ? 'À valider' : undefined,
              badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
            },
            { id: 'suivi', label: 'Suivi & Mesures', icon: Activity },
            { id: 'messages', label: 'Messages', icon: MessageSquare },
            { id: 'historique', label: 'Historique', icon: History },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-3.5 text-xs font-bold whitespace-nowrap transition-all border-b-2 flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
                  : 'border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black border ${tab.badgeColor}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 min-h-[400px]">
          {activeTab === 'resume' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
              
              {/* COORDONNÉES & INFORMATIONS ADMINISTRATIVES (ÉDITION DIRECTE SYNCHRONISÉE) */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800/80">
                  <div>
                    <h3 className="font-bold text-base text-zinc-100 flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-emerald-400" />
                      <span>Coordonnées & Informations Administratives</span>
                    </h3>
                    <p className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-1.5">
                      <Edit3 className="w-3 h-3 text-emerald-400" />
                      Cliquez sur n'importe quel champ pour le modifier directement — synchronisation immédiate dans tout l'espace.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Édition directe active
                    </span>
                    <span className="text-[10px] text-zinc-500 uppercase font-mono">
                      ID : {currentClient.id}
                    </span>
                  </div>
                </div>

                {(() => {
                  const nameParts = (currentClient.name || '').trim().split(/\s+/);
                  const firstNameVal = currentClient.bilanDeForme?.prenom ?? nameParts[0] ?? '';
                  const lastNameVal = currentClient.bilanDeForme?.nom ?? nameParts.slice(1).join(' ');

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <UserIcon className="w-3 h-3 text-zinc-400" />
                          Prénom
                        </label>
                        <input
                          type="text"
                          value={firstNameVal}
                          onChange={(e) => {
                            const nextPrenom = e.target.value;
                            const combined = `${nextPrenom} ${lastNameVal}`.trim();
                            updateUser(currentClient.id, {
                              name: combined || nextPrenom,
                              bilanDeForme: { ...(currentClient.bilanDeForme || ({} as any)), prenom: nextPrenom, nom: lastNameVal }
                            });
                          }}
                          placeholder="Prénom"
                          className="w-full bg-transparent text-white font-bold text-sm focus:outline-none"
                        />
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <UserIcon className="w-3 h-3 text-zinc-400" />
                          Nom
                        </label>
                        <input
                          type="text"
                          value={lastNameVal}
                          onChange={(e) => {
                            const nextNom = e.target.value;
                            const combined = `${firstNameVal} ${nextNom}`.trim();
                            updateUser(currentClient.id, {
                              name: combined || firstNameVal,
                              bilanDeForme: { ...(currentClient.bilanDeForme || ({} as any)), prenom: firstNameVal, nom: nextNom }
                            });
                          }}
                          placeholder="Nom de famille"
                          className="w-full bg-transparent text-white font-bold text-sm focus:outline-none"
                        />
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <Mail className="w-3 h-3 text-zinc-400" />
                          Adresse Email
                        </label>
                        <input
                          type="email"
                          value={currentClient.email || ''}
                          onChange={(e) => updateUser(currentClient.id, { email: e.target.value })}
                          placeholder="email@exemple.com"
                          className="w-full bg-transparent text-white font-bold text-sm focus:outline-none"
                        />
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-zinc-400" />
                          Téléphone
                        </label>
                        <input
                          type="tel"
                          value={currentClient.phone || currentClient.bilanDeForme?.telephone || ''}
                          onChange={(e) => updateUser(currentClient.id, { phone: e.target.value })}
                          placeholder="06 00 00 00 00"
                          className="w-full bg-transparent text-white font-bold text-sm focus:outline-none"
                        />
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <Briefcase className="w-3 h-3 text-zinc-400" />
                          Profession
                        </label>
                        <input
                          type="text"
                          value={currentClient.profession || currentClient.bilanDeForme?.profession || ''}
                          onChange={(e) => updateUser(currentClient.id, { profession: e.target.value })}
                          placeholder="Non renseignée"
                          className="w-full bg-transparent text-white font-bold text-sm focus:outline-none"
                        />
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 sm:col-span-2 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-zinc-400" />
                          Adresse Postale
                        </label>
                        <input
                          type="text"
                          value={currentClient.postalAddress || currentClient.bilanDeForme?.adressePostale || ''}
                          onChange={(e) => updateUser(currentClient.id, { postalAddress: e.target.value })}
                          placeholder="Adresse complète, Code postal, Ville"
                          className="w-full bg-transparent text-white font-bold text-sm focus:outline-none"
                        />
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <Lock className="w-3 h-3 text-zinc-400" />
                          Code d'accès PIN
                        </label>
                        <input
                          type="text"
                          value={currentClient.pin || ''}
                          onChange={(e) => updateUser(currentClient.id, { pin: e.target.value })}
                          placeholder="1234"
                          className="w-full bg-transparent text-emerald-400 font-mono font-bold text-sm focus:outline-none"
                        />
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-zinc-400" />
                          Date d'adhésion
                        </label>
                        <input
                          type="text"
                          value={currentClient.createdAt || currentClient.bilanDeForme?.date || '2026-01-15'}
                          onChange={(e) => updateUser(currentClient.id, { createdAt: e.target.value })}
                          className="w-full bg-transparent text-white font-bold text-sm focus:outline-none"
                        />
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <Crosshair className="w-3 h-3 text-zinc-400" />
                          Objectif Principal
                        </label>
                        <select
                          value={currentClient.objective || 'sèche'}
                          onChange={(e) => {
                            const val = e.target.value as 'sèche' | 'maintien' | 'prise_de_masse';
                            setClientObjective(val);
                            updateUser(currentClient.id, {
                              objective: val,
                              settings: { ...clientSettings, objective: val }
                            });
                          }}
                          className="w-full bg-zinc-950 text-white font-bold text-sm focus:outline-none"
                        >
                          <option value="sèche">Sèche / Perte de gras</option>
                          <option value="maintien">Maintien</option>
                          <option value="prise_de_masse">Prise de masse</option>
                        </select>
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <Activity className="w-3 h-3 text-zinc-400" />
                          Précision objectif
                        </label>
                        <input
                          type="text"
                          value={currentClient.objectiveDetails || ''}
                          onChange={(e) => {
                            setClientObjectiveDetails(e.target.value);
                            updateUser(currentClient.id, {
                              objectiveDetails: e.target.value,
                              settings: { ...clientSettings, objectiveDetails: e.target.value }
                            });
                          }}
                          placeholder="Ex: Modérée, -5kg..."
                          className="w-full bg-transparent text-white font-bold text-sm focus:outline-none"
                        />
                      </div>

                      <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 focus-within:border-emerald-500 transition-colors">
                        <label className="text-zinc-500 block text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-zinc-400" />
                          Statut dossier
                        </label>
                        <select
                          value={currentClient.status || 'active'}
                          onChange={(e) => updateUser(currentClient.id, { status: e.target.value as 'active' | 'pending' })}
                          className="w-full bg-zinc-950 text-emerald-400 font-bold text-sm focus:outline-none"
                        >
                          <option value="active">Actif</option>
                          <option value="pending">En attente</option>
                        </select>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* SUMMARY BANNER - RÉSUMÉ SYNCHRONISÉ DES PRÉFÉRENCES DU CLIENT */}
              <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 rounded-2xl p-5 relative overflow-hidden space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm text-zinc-200 uppercase tracking-wider">
                      Résumé des préférences du client
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                    Synchronisé en direct
                  </span>
                </div>

                {/* Styles favoris mis en avant */}
                <div className="bg-zinc-950/70 p-3.5 rounded-xl border border-zinc-800/80">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-2">
                    Styles de repas favoris ({(clientSettings.mealTextures || []).length})
                  </span>
                  {(clientSettings.mealTextures && clientSettings.mealTextures.length > 0) ? (
                    <div className="flex flex-wrap gap-1.5">
                      {clientSettings.mealTextures.map(tex => (
                        <span
                          key={tex}
                          className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/25"
                        >
                          {tex}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-zinc-500 italic">Aucun style sélectionné dans « Préférences du Client ».</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Structure & Rythme</span>
                    <span className="text-xs font-semibold text-zinc-200 block">
                      {clientSettings.mealsCount ?? clientSettings.mealCount ?? 3} repas • {clientSettings.snacksCount ?? clientSettings.snackCount ?? 0} collation(s)
                    </span>
                    <span className="text-[11px] text-sky-400 font-medium block mt-0.5">
                      {clientSettings.trainingDaysPerWeek ?? clientSettings.trainingDays ?? 3} séances / semaine
                    </span>
                  </div>

                  <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Prep My Meal XL</span>
                    <span className="text-xs font-semibold text-zinc-200 block">
                      {clientSettings.pmmDistribution === 'midi_only'
                        ? 'Midi uniquement (500g)'
                        : clientSettings.pmmDistribution === 'soir_only'
                        ? 'Soir uniquement (500g)'
                        : 'Midi & Soir (2x 500g)'}
                    </span>
                    <span className={`text-[11px] font-semibold block mt-0.5 ${clientSettings.pmmSavorySides === 'oui' ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {clientSettings.pmmSavorySides === 'oui' ? 'Accompagnement salé autorisé' : 'Plat seul (aucun accompagnement)'}
                    </span>
                  </div>

                  <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Desserts après repas</span>
                    <span className={`text-xs font-semibold block ${clientSettings.dessertPreference === 'oui' ? 'text-amber-400' : 'text-zinc-300'}`}>
                      {clientSettings.dessertPreference === 'oui' 
                        ? `Oui (${(clientSettings.dessertMeals || []).join(' & ') || 'Midi'})`
                        : 'Aucun dessert'}
                    </span>
                    {clientSettings.dessertPreference === 'oui' && clientSettings.dessertTypes && clientSettings.dessertTypes.length > 0 && (
                      <span className="text-[11px] text-zinc-400 block mt-0.5 truncate">
                        {clientSettings.dessertTypes.map(dt =>
                          dt === 'fruits_frais' ? 'Fruits frais' :
                          dt === 'skyr_laitage' ? 'Skyr/Laitage' :
                          dt === 'compote' ? 'Compote' :
                          dt === 'chocolat_noir' ? 'Chocolat noir' : dt
                        ).join(', ')}
                      </span>
                    )}
                  </div>

                  <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Régime & Sélections</span>
                    <span className="text-xs font-semibold text-zinc-200 block">
                      {clientSettings.dietaryRestriction && clientSettings.dietaryRestriction !== 'none'
                        ? clientSettings.dietaryRestriction
                        : 'Sans restriction'}
                    </span>
                    <span className="text-[11px] text-emerald-400 font-semibold block mt-0.5">
                      {(clientSettings.allowedFoodIds || []).length} aliments • {(clientSettings.allowedPmmIds || []).length} PMM
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION 1 : BIOMÉTRIE ET CIBLES (MACROS) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Biométrie */}
                <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
                  <div className="absolute -top-4 -right-4 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <UserIcon className="w-32 h-32 text-emerald-500" />
                  </div>
                  
                  <div className="mb-6 relative z-10">
                    <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                      <div className="p-2 bg-emerald-500/10 rounded-lg">
                        <Activity className="w-5 h-5 text-emerald-500" />
                      </div>
                      Biométrie
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1">Données physiques actuelles</p>
                  </div>
                  
                  <div className="space-y-5 relative z-10 mt-auto">
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Poids (kg)</label>
                      <input 
                        type="number" 
                        value={clientSettings.weightKg}
                        onChange={(e) => handleUpdateSettings({ weightKg: Number(e.target.value) })}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-lg font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">Masse Grasse (%)</label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input 
                              type="checkbox"
                              checked={clientSettings.bodyFatUnknown || false}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  handleUpdateSettings({ bodyFatUnknown: true, bodyFatPercent: undefined });
                                } else {
                                  handleUpdateSettings({ bodyFatUnknown: false });
                                }
                              }}
                              className="w-3 h-3 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-900"
                            />
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Inconnue</span>
                          </label>
                        </div>
                        <input 
                          type="number" step="0.1"
                          value={clientSettings.bodyFatPercent || ''}
                          disabled={clientSettings.bodyFatUnknown}
                          onChange={(e) => handleUpdateSettings({ bodyFatPercent: Number(e.target.value) })}
                          placeholder={clientSettings.bodyFatUnknown ? "Non renseignée" : "Ex: 15%"}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Taille (cm)</label>
                        <input 
                          type="number" 
                          value={clientSettings.heightCm || ''}
                          onChange={(e) => handleUpdateSettings({ heightCm: Number(e.target.value) })}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cibles Nutritionnelles */}
                <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col group hover:border-purple-500/30 transition-colors relative overflow-hidden">
                  <div className="absolute -top-4 -right-4 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <Crosshair className="w-40 h-40 text-purple-500" />
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4 relative z-10">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                          <div className="p-2 bg-purple-500/10 rounded-lg">
                            <Crosshair className="w-5 h-5 text-purple-500" />
                          </div>
                          Cibles Nutritionnelles
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            const nextLock = !(clientSettings.locks?.nutritionalTargets);
                            handleUpdateSettings({
                              locks: { ...(clientSettings.locks || {}), nutritionalTargets: nextLock }
                            });
                          }}
                          title={clientSettings.locks?.nutritionalTargets ? "Verrouillé pour l'adhérent (cliquez pour déverrouiller)" : "Modifiable par l'adhérent (cliquez pour verrouiller)"}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                            clientSettings.locks?.nutritionalTargets
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                              : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-emerald-500/40'
                          }`}
                        >
                          {clientSettings.locks?.nutritionalTargets ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          <span>{clientSettings.locks?.nutritionalTargets ? 'Verrouillé adhérent' : 'Libre adhérent'}</span>
                        </button>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        Répartition des macros et objectifs • Les cadenas restreignent uniquement l'adhérent, l'administrateur garde toujours l'accès complet.
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2">
                      <select 
                        value={clientSettings.dietIntensity || 'moderee'}
                        onChange={(e) => {
                          const val = e.target.value;
                          let newObjective = 'sèche';
                          let newObjectiveDetails = '';
                          if (val.startsWith('tres_peu_restrictive') || val === 'moderee' || val === 'tres_restrictive') {
                            newObjective = 'sèche';
                            newObjectiveDetails = val === 'tres_peu_restrictive' ? 'Très peu restrictive' : (val === 'moderee' ? 'Modérée' : 'Très restrictive');
                          } else if (val === 'maintien_strict') {
                            newObjective = 'maintien';
                          } else if (val === 'pm_legere' || val === 'pm_intense') {
                            newObjective = 'prise_de_masse';
                            newObjectiveDetails = val === 'pm_legere' ? 'Légère' : 'Intense';
                          }
                          updateUser(currentClient.id, { 
                            objective: newObjective as any, 
                            objectiveDetails: newObjectiveDetails, 
                            settings: { ...clientSettings, dietIntensity: val } 
                          });
                        }}
                        className="bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 text-xs font-semibold focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none"
                      >
                        <option value="tres_peu_restrictive">Sèche - Très peu restrictive</option>
                        <option value="moderee">Sèche - Modérée</option>
                        <option value="tres_restrictive">Sèche - Très restrictive (Agressif)</option>
                        <option value="maintien_strict">Maintien calorique</option>
                        <option value="pm_legere">Prise de masse - Légère</option>
                        <option value="pm_intense">Prise de masse - Intense</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => syncAllPlans(undefined, 'Plan synchronisé')}
                        className="px-3 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap"
                        title="Recalculer le plan alimentaire avec ces cibles"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Synchroniser plan</span>
                      </button>
                      
                      <button 
                        type="button"
                        disabled={isCalculatingMacros}
                        onClick={async () => {
                          setIsCalculatingMacros(true);
                          const val = clientSettings.dietIntensity || 'moderee';
                          let newObjective: 'sèche' | 'maintien' | 'prise_de_masse' = 'sèche';
                          let newObjectiveDetails = '';
                          if (val.startsWith('tres_peu_restrictive') || val === 'moderee' || val === 'tres_restrictive') {
                            newObjective = 'sèche';
                            newObjectiveDetails = val === 'tres_peu_restrictive' ? 'Très peu restrictive' : (val === 'moderee' ? 'Modérée' : 'Très restrictive');
                          } else if (val === 'maintien_strict') {
                            newObjective = 'maintien';
                          } else if (val === 'pm_legere' || val === 'pm_intense') {
                            newObjective = 'prise_de_masse';
                            newObjectiveDetails = val === 'pm_legere' ? 'Légère' : 'Intense';
                          }

                          const computeLocalFallback = () => {
                            const w = Number(clientSettings.weightKg) || 80;
                            const h = Number(clientSettings.heightCm) || 175;
                            const days = Number(clientSettings.trainingDaysPerWeek ?? clientSettings.trainingDays ?? 3);
                            const activityMult = days >= 5 ? 1.6 : days >= 3 ? 1.5 : 1.35;
                            const bmr = 10 * w + 6.25 * h - 5 * 30 + 5;
                            const tdee = bmr * activityMult;
                            const intensityFactor =
                              val === 'tres_peu_restrictive' ? 0.90 :
                              val === 'moderee' ? 0.80 :
                              val === 'tres_restrictive' ? 0.72 :
                              val === 'pm_legere' ? 1.10 :
                              val === 'pm_intense' ? 1.18 : 1.0;
                            const baseKcal = Math.max(1300, Math.round((tdee * intensityFactor) / 10) * 10);
                            const proteinTarget = Math.round(w * 2.2);
                            const fatsTarget = Math.round(w * 1.0);
                            const carbsTarget = Math.max(40, Math.round((baseKcal - proteinTarget * 4 - fatsTarget * 9) / 4));
                            const reconciledKcal = Math.round(proteinTarget * 4 + carbsTarget * 4 + fatsTarget * 9);
                            return { baseKcal: reconciledKcal, proteinTarget, carbsTarget, fatsTarget };
                          };

                          let calcResult = computeLocalFallback();
                          try {
                            const res = await fetch('/api/calculate-macros', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ 
                                objective: val,
                                weightKg: clientSettings.weightKg,
                                heightCm: clientSettings.heightCm,
                                intensity: val
                              })
                            });
                            if (res.ok) {
                              const data = await res.json();
                              if (data && Number(data.baseKcal) > 0) {
                                calcResult = {
                                  baseKcal: Math.round(Number(data.baseKcal)),
                                  proteinTarget: Math.round(Number(data.proteinTarget) || calcResult.proteinTarget),
                                  carbsTarget: Math.round(Number(data.carbsTarget) || calcResult.carbsTarget),
                                  fatsTarget: Math.round(Number(data.fatsTarget) || calcResult.fatsTarget),
                                };
                              }
                            }
                          } catch {
                            // Deterministic fallback already populated
                          }

                          const nextSettings = {
                            ...clientSettings,
                            dietIntensity: val,
                            objective: newObjective,
                            objectiveDetails: newObjectiveDetails,
                            baseKcal: calcResult.baseKcal,
                            proteinTarget: calcResult.proteinTarget,
                            carbsTarget: calcResult.carbsTarget,
                            fatsTarget: calcResult.fatsTarget
                          };

                          updateUser(currentClient.id, {
                            objective: newObjective,
                            objectiveDetails: newObjectiveDetails,
                            settings: nextSettings
                          });
                          syncAllPlans(nextSettings, 'Plan synchronisé');
                          setSyncPopupInfo({
                            kcal: calcResult.baseKcal,
                            protein: calcResult.proteinTarget,
                            carbs: calcResult.carbsTarget,
                            fats: calcResult.fatsTarget
                          });
                          setTimeout(() => setSyncPopupInfo(null), 4000);
                          setIsCalculatingMacros(false);
                        }}
                        id="ai-calc-btn"
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-60 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-2 whitespace-nowrap shadow-lg shadow-purple-900/20"
                      >
                        {isCalculatingMacros ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Brain className="w-4 h-4" />
                        )}
                        <span>{isCalculatingMacros ? 'Calcul...' : 'Calcul Auto'}</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-auto relative z-10">
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 focus-within:border-emerald-500">
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Calories</label>
                      <input 
                        type="number" 
                        value={clientSettings.baseKcal || ''}
                        onChange={(e) => handleKcalChange(Number(e.target.value))}
                        className="w-full bg-transparent text-zinc-100 text-2xl font-black focus:outline-none"
                      />
                      {totalMacroKcal > 0 && Math.abs(totalMacroKcal - (clientSettings.baseKcal || 0)) > 50 ? (
                        <p className="text-[10px] text-amber-500 mt-1 font-medium bg-amber-500/10 inline-block px-1.5 py-0.5 rounded">Reel: ~{Math.round(totalMacroKcal)} kcal</p>
                      ) : (
                        <p className="text-[10px] text-zinc-600 mt-1">kcal / jour</p>
                      )}
                    </div>
                    
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 border-b-2 border-b-emerald-500 focus-within:border-emerald-500">
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Protéines</label>
                      <div className="flex items-baseline gap-1">
                        <input 
                          type="number" 
                          value={clientSettings.proteinTarget || ''}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            const nextKcal = Math.round(val * 4 + (clientSettings.carbsTarget || 0) * 4 + (clientSettings.fatsTarget || 0) * 9);
                            const nextSettings = { ...clientSettings, proteinTarget: val, baseKcal: nextKcal > 0 ? nextKcal : clientSettings.baseKcal };
                            updateUser(currentClient.id, { settings: nextSettings });
                            syncAllPlans(nextSettings, 'Plan synchronisé');
                          }}
                          className="w-full bg-transparent text-zinc-100 text-2xl font-black focus:outline-none"
                        />
                        <span className="text-zinc-500 font-medium">g</span>
                      </div>
                      {totalMacroKcal > 0 && <p className="text-[10px] text-emerald-400 mt-1 font-medium bg-emerald-500/10 inline-block px-1.5 py-0.5 rounded">{proteinPercent}%</p>}
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 border-b-2 border-b-blue-500 focus-within:border-blue-500">
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Glucides</label>
                      <div className="flex items-baseline gap-1">
                        <input 
                          type="number" 
                          value={clientSettings.carbsTarget || ''}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            const nextKcal = Math.round((clientSettings.proteinTarget || 0) * 4 + val * 4 + (clientSettings.fatsTarget || 0) * 9);
                            const nextSettings = { ...clientSettings, carbsTarget: val, baseKcal: nextKcal > 0 ? nextKcal : clientSettings.baseKcal };
                            updateUser(currentClient.id, { settings: nextSettings });
                            syncAllPlans(nextSettings, 'Plan synchronisé');
                          }}
                          className="w-full bg-transparent text-zinc-100 text-2xl font-black focus:outline-none"
                        />
                        <span className="text-zinc-500 font-medium">g</span>
                      </div>
                      {totalMacroKcal > 0 && <p className="text-[10px] text-blue-400 mt-1 font-medium bg-blue-500/10 inline-block px-1.5 py-0.5 rounded">{carbsPercent}%</p>}
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 border-b-2 border-b-amber-500 focus-within:border-amber-500">
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Lipides</label>
                      <div className="flex items-baseline gap-1">
                        <input 
                          type="number" 
                          value={clientSettings.fatsTarget || ''}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            const nextKcal = Math.round((clientSettings.proteinTarget || 0) * 4 + (clientSettings.carbsTarget || 0) * 4 + val * 9);
                            const nextSettings = { ...clientSettings, fatsTarget: val, baseKcal: nextKcal > 0 ? nextKcal : clientSettings.baseKcal };
                            updateUser(currentClient.id, { settings: nextSettings });
                            syncAllPlans(nextSettings, 'Plan synchronisé');
                          }}
                          className="w-full bg-transparent text-zinc-100 text-2xl font-black focus:outline-none"
                        />
                        <span className="text-zinc-500 font-medium">g</span>
                      </div>
                      {totalMacroKcal > 0 && <p className="text-[10px] text-amber-400 mt-1 font-medium bg-amber-500/10 inline-block px-1.5 py-0.5 rounded">{fatsPercent}%</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2 : CONFIGURATION DES REPAS */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden group hover:border-blue-500/30 transition-colors">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                  <Settings2 className="w-32 h-32 text-blue-500" />
                </div>
                
                <div className="mb-6 relative z-10">
                  <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <Settings2 className="w-5 h-5 text-blue-500" />
                    </div>
                    Structure des repas
                  </h3>
                  <p className="text-sm text-zinc-400 mt-1">Fréquence et préférences d'organisation</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Nombre de repas</label>
                    <select 
                      value={clientSettings.mealsCount ?? clientSettings.mealCount ?? 3}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        handleUpdateSettings({ mealsCount: val, mealCount: val });
                      }}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    >
                      <option value={2}>2 repas (Jeûne intermittent)</option>
                      <option value={3}>3 repas (Classique)</option>
                      <option value={4}>4 repas</option>
                      <option value={5}>5 repas (Prise de masse)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Collations</label>
                    <select 
                      value={clientSettings.snacksCount ?? clientSettings.snackCount ?? 0}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        handleUpdateSettings({ snacksCount: val, snackCount: val });
                      }}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    >
                      <option value={0}>Aucune collation</option>
                      <option value={1}>1 collation</option>
                      <option value={2}>2 collations</option>
                      <option value={3}>3 collations</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Jours d'entraînement</label>
                    <select 
                      value={clientSettings.trainingDaysPerWeek ?? clientSettings.trainingDays ?? 3}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        handleUpdateSettings({ trainingDaysPerWeek: val, trainingDays: val });
                      }}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    >
                      {[0,1,2,3,4,5,6,7].map(d => (
                        <option key={d} value={d}>{d} jour{d > 1 ? 's' : ''} / sem</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Régime spécial</label>
                    <select 
                      value={clientSettings.dietaryRestriction || 'none'}
                      onChange={(e) => handleUpdateSettings({ dietaryRestriction: e.target.value as any })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    >
                      <option value="none">Sans restriction</option>
                      <option value="vegetarian">Végétarien</option>
                      <option value="vegan">Vegan</option>
                      <option value="pescatarian">Pescétarien</option>
                      <option value="halal">Halal</option>
                      <option value="sans_porc">Sans porc</option>
                      <option value="sans_lactose">Sans lactose</option>
                      <option value="sans_gluten">Sans gluten</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 3 : PRÉFÉRENCES & AUTONOMIE */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Préférences */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                  <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2 mb-6">
                    <Pizza className="w-5 h-5 text-amber-500" />
                    Préférences du Client
                  </h3>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Styles de repas favoris</label>
                      <div className="flex flex-wrap gap-2">
                        {['Plats en sauce', 'Viandes / Poisson avec riz ou pommes de terre', 'Salades composées', 'Sandwichs et wraps', 'Gratins', 'Smoothies', 'Repas froids', 'Repas chauds', 'Petit-déjeuner sucré', 'Petit-déjeuner salé'].map(opt => {
                          const isChecked = (clientSettings.mealTextures || []).includes(opt);
                          return (
                            <label key={opt} className={`flex items-center space-x-2 cursor-pointer px-3 py-1.5 rounded-xl border transition-colors ${isChecked ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}>
                              <input 
                                type="checkbox" 
                                checked={isChecked}
                                onChange={(e) => {
                                  const current = clientSettings.mealTextures || [];
                                  let next;
                                  if (e.target.checked) next = [...current, opt];
                                  else next = current.filter(x => x !== opt);
                                  handleUpdateSettings({ mealTextures: next });
                                }}
                                className="hidden"
                              />
                              <span className="text-sm font-medium">{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Quand il cuisine</label>
                        <select 
                          value={clientSettings.mealPrepPreference || 'instant'}
                          onChange={(e) => handleUpdateSettings({ mealPrepPreference: e.target.value as any })}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                        >
                          <option value="instant">Au moment du repas</option>
                          <option value="plusieurs_portions">2-3 repas d'avance</option>
                          <option value="plusieurs_jours">Une fois pour la semaine</option>
                          <option value="non">Je ne cuisine pas</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Variété</label>
                        <select 
                          value={clientSettings.mealVariety || 'different'}
                          onChange={(e) => handleUpdateSettings({ mealVariety: e.target.value as any })}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                        >
                          <option value="different">Changer tous les jours</option>
                          <option value="repetitif">Répéter certains repas</option>
                          <option value="tres_repetitif">Toujours la même chose</option>
                        </select>
                      </div>
                    </div>

                    {/* QUESTIONS PRÉFÉRENCES : ACCOMPAGNEMENTS PMM & DESSERTS */}
                    <div className="pt-4 border-t border-zinc-800 space-y-4">
                      {/* Répartition Prep My Meal XL */}
                      <div className="bg-zinc-950/70 p-4 rounded-xl border border-zinc-800 space-y-2">
                        <label className="text-xs font-bold text-zinc-200 block">
                          Répartition Prep My Meal XL (1 000g)
                        </label>
                        <select 
                          value={clientSettings.pmmDistribution || 'midi_soir'}
                          onChange={(e) => handleUpdateSettings({ pmmDistribution: e.target.value as any })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 text-xs font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                        >
                          <option value="midi_soir">Midi et Soir (2x 500g - Recommandé)</option>
                          <option value="midi_only">Midi uniquement (500g)</option>
                          <option value="soir_only">Soir uniquement (500g)</option>
                        </select>
                      </div>

                      {/* Question 1: Accompagnement salé PMM */}
                      <div className="bg-zinc-950/70 p-4 rounded-xl border border-zinc-800 space-y-2.5">
                        <div>
                          <label className="text-xs font-bold text-zinc-200 block">
                            1. Lorsqu’un repas contient un plat Prep My Meal, souhaitez-vous ajouter d’autres aliments salés en accompagnement ?
                          </label>
                          <p className="text-[11px] text-zinc-500 mt-0.5">
                            Par défaut, aucun aliment salé supplémentaire n'est ajouté (aucun haricot vert, riz ou légume supplémentaire).
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateSettings({ pmmSavorySides: 'non' })}
                            className={`p-3 text-left rounded-xl text-xs font-semibold border transition-all ${
                              (clientSettings.pmmSavorySides || 'non') === 'non'
                                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                            }`}
                          >
                            <div className="font-bold">Non, aucun accompagnement salé (plat seul)</div>
                            <div className="text-[10px] text-zinc-400 mt-0.5">Option neutre recommandée.</div>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleUpdateSettings({ pmmSavorySides: 'oui' })}
                            className={`p-3 text-left rounded-xl text-xs font-semibold border transition-all ${
                              clientSettings.pmmSavorySides === 'oui'
                                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                            }`}
                          >
                            <div className="font-bold">Oui, autoriser accompagnement salé</div>
                            <div className="text-[10px] text-zinc-400 mt-0.5">Légumes ou accompagnements légers.</div>
                          </button>
                        </div>
                      </div>

                      {/* Question 2: Dessert */}
                      <div className="bg-zinc-950/70 p-4 rounded-xl border border-zinc-800 space-y-2.5">
                        <div>
                          <label className="text-xs font-bold text-zinc-200 block">
                            2. Souhaitez-vous avoir un dessert après certains repas ?
                          </label>
                          <p className="text-[11px] text-zinc-500 mt-0.5">
                            Par défaut, aucun dessert n'est imposé sans accord explicite.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateSettings({ dessertPreference: 'non' })}
                            className={`p-3 text-left rounded-xl text-xs font-semibold border transition-all ${
                              (clientSettings.dessertPreference || 'non') === 'non'
                                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                            }`}
                          >
                            <div className="font-bold">Non, aucun dessert (par défaut)</div>
                            <div className="text-[10px] text-zinc-400 mt-0.5">Aucun dessert ajouté au plan.</div>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleUpdateSettings({ 
                              dessertPreference: 'oui',
                              dessertTypes: clientSettings.dessertTypes && clientSettings.dessertTypes.length > 0 ? clientSettings.dessertTypes : ['fruits_frais'],
                              dessertMeals: clientSettings.dessertMeals && clientSettings.dessertMeals.length > 0 ? clientSettings.dessertMeals : ['Midi']
                            })}
                            className={`p-3 text-left rounded-xl text-xs font-semibold border transition-all ${
                              clientSettings.dessertPreference === 'oui'
                                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                            }`}
                          >
                            <div className="font-bold">Oui, intégrer un dessert</div>
                            <div className="text-[10px] text-zinc-400 mt-0.5">Calibré selon les cibles macros.</div>
                          </button>
                        </div>

                        {/* Question 3: Types et repas pour dessert */}
                        {clientSettings.dessertPreference === 'oui' && (
                          <div className="pt-2.5 border-t border-zinc-800/80 space-y-2.5">
                            <label className="text-xs font-bold text-emerald-400 block">
                              3. Types de desserts et repas concernés :
                            </label>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {[
                                { id: 'fruits_frais', label: 'Fruits frais de saison' },
                                { id: 'skyr_laitage', label: 'Skyr, fromage blanc ou yaourt' },
                                { id: 'compote', label: 'Compote sans sucre ajouté' },
                                { id: 'chocolat_noir', label: 'Chocolat noir 70%+' }
                              ].map(dt => {
                                const isChecked = (clientSettings.dessertTypes || []).includes(dt.id);
                                return (
                                  <button
                                    key={dt.id}
                                    type="button"
                                    onClick={() => {
                                      const current = clientSettings.dessertTypes || [];
                                      const next = isChecked ? (current.length > 1 ? current.filter(t => t !== dt.id) : current) : [...current, dt.id];
                                      handleUpdateSettings({ dessertTypes: next });
                                    }}
                                    className={`p-2 text-left rounded-lg text-xs font-medium border transition-colors ${
                                      isChecked
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                                    }`}
                                  >
                                    {isChecked ? '✓ ' : '+ '} {dt.label}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex items-center gap-2 pt-1.5">
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Repas :</span>
                              {(['Midi', 'Soir'] as const).map(m => {
                                const isChecked = (clientSettings.dessertMeals || []).includes(m);
                                return (
                                  <button
                                    key={m}
                                    type="button"
                                    onClick={() => {
                                      const current = clientSettings.dessertMeals || [];
                                      const next = isChecked ? (current.length > 1 ? current.filter(x => x !== m) : current) : [...current, m];
                                      handleUpdateSettings({ dessertMeals: next });
                                    }}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                                      isChecked
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                                    }`}
                                  >
                                    {m === 'Midi' ? 'Déjeuner (Midi)' : 'Dîner (Soir)'} {isChecked ? '✓' : ''}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Autonomie et Notes Privées */}
                <div className="space-y-6">
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                    <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2 mb-4">
                      <Lock className="w-5 h-5 text-red-500" />
                      Niveau d'Autonomie
                    </h3>
                    <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-2">Verrouillage</h4>
                    <p className="text-sm text-zinc-400 mb-6">Verrouillez les informations que l’adhérent ne doit pas pouvoir modifier.</p>
                    
                    <div className="space-y-3">
                      {[
                        { id: 'foodPreferences', label: 'Préférences alimentaires' },
                        { id: 'nutritionalTargets', label: 'Cible nutritionnelle' },
                        { id: 'lifestyle', label: 'Mode de vie et besoins' }
                      ].map((item) => {
                        const isLocked = clientSettings.locks?.[item.id] || false;
                        return (
                          <div key={item.id} className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                            <span className="text-sm font-medium text-zinc-300">{item.label}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={isLocked}
                                onChange={(e) => {
                                  handleUpdateSettings({
                                    locks: {
                                      ...(clientSettings.locks || {}),
                                      [item.id]: e.target.checked
                                    }
                                  });
                                }}
                                className="sr-only peer" 
                              />
                              <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-500"></div>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden">
                    <h3 className="font-bold text-lg text-amber-500 flex items-center gap-2 mb-4">
                      Notes Privées
                    </h3>
                    <textarea 
                      className="w-full h-32 bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 text-amber-100 placeholder-amber-500/40 focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-sm outline-none resize-none"
                      value={currentClient.privateCoachNote || ''}
                      onChange={(e) => updateUser(currentClient.id, { privateCoachNote: e.target.value })}
                      placeholder="Notes invisibles pour le client..."
                    />
                  </div>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'training' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
              
              {/* SPORT VALIDATION SUCCESS ALERT */}
              {sportValidationSuccess && (
                <div className="bg-emerald-500/15 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3 text-emerald-400 text-xs font-bold animate-in fade-in">
                  <Check className="w-5 h-5 flex-shrink-0" />
                  <span>Le programme sportif a été validé et envoyé à l'adhérent avec succès. Son espace sportif est maintenant débloqué !</span>
                </div>
              )}

              {/* PAIN ALERT BANNER */}
              {currentClient.painAlert && (
                <div className="bg-amber-950/30 border border-amber-500/40 rounded-2xl p-5 text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-amber-300">Alerte Douleur Signalée par l'Adhérent</h4>
                      <p className="text-xs text-amber-200/90 mt-1">{currentClient.painAlert}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => clearPainAlert(currentClient.id)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black rounded-xl transition-all shrink-0 shadow-sm"
                  >
                    Marquer comme résolue
                  </button>
                </div>
              )}

              {/* SPORT STATUS HIGHLIGHT */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-zinc-900 border border-zinc-800 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-emerald-400">
                    <Dumbbell className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-white text-base">Programme d'Entraînement Actif</h3>
                      {currentClient.sportProgramStatus === 'a_preparer' || currentClient.sportQuestionnaireStatus === 'envoye' ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          À préparer
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Disponible
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Supervisez les charges, assignez un cycle de travail et suivez les records de l'athlète.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      validateAndSendSportProgram(
                        currentClient.id,
                        chosenProgramId,
                        sportCoachNotes,
                        chosenHomeProgramId || null
                      );
                      setSportValidationSuccess(true);
                      setTimeout(() => setSportValidationSuccess(false), 3500);
                    }}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black rounded-xl transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Valider &amp; Envoyer le programme</span>
                  </button>
                </div>
              </div>

              {/* ASSIGNED PROGRAM CONFIGURATION & SESSIONS */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-emerald-400" />
                      <span>Choix du programme sportif</span>
                    </h4>
                    <p className="text-xs text-zinc-400 mt-1">Sélectionnez le programme club Natif Body ainsi que l'éventuel programme complémentaire domicile / extérieur.</p>
                  </div>

                  <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                    {clubPrograms.length} programmes club • {homeOutdoorPrograms.length} domicile/ext.
                  </span>
                </div>

                <SportAiProposal
                  client={currentClient}
                  programs={clubPrograms}
                  onApply={(programId) => {
                    setChosenProgramId(programId);
                    assignProgramToUser(programId, currentClient.id);
                  }}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-1 space-y-4">
                    <div>
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">
                        Programme Club Natif Body :
                      </label>
                      <select
                        value={chosenProgramId}
                        onChange={(e) => {
                          setChosenProgramId(e.target.value);
                          assignProgramToUser(e.target.value, currentClient.id);
                        }}
                        className="w-full bg-zinc-950 border border-zinc-800 hover:border-emerald-500 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500 transition-colors"
                      >
                        {clubPrograms.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.title} ({p.frequencyHebdo || p.weeklyFrequency || 3}x/sem • {p.level || 'Tous niveaux'})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* PROGRAM INFO CARD */}
                    {(() => {
                      const prog = clubPrograms.find(p => p.id === chosenProgramId) || clubPrograms[0];
                      if (!prog) return null;
                      return (
                        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/80 space-y-2 text-xs">
                          <span className="font-bold text-white block">{prog.title}</span>
                          <p className="text-zinc-400 text-[11px] leading-relaxed">{prog.description}</p>
                          <div className="pt-2 border-t border-zinc-800/60 flex justify-between text-zinc-500 font-bold text-[10px] uppercase">
                            <span>Niveau : <strong className="text-emerald-400">{prog.level || 'Adaptatif'}</strong></span>
                            <span>Fréquence : <strong className="text-emerald-400">{prog.frequencyHebdo || prog.weeklyFrequency || 3}x/sem</strong></span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* PROGRAMME COMPLÉMENTAIRE DOMICILE & EXTÉRIEUR */}
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 space-y-2.5">
                      <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Home className="w-3.5 h-3.5" />
                        <span>Option Domicile &amp; Extérieur :</span>
                      </label>
                      {currentClient.sportQuestionnaire?.programmeDomicileExterieur && currentClient.sportQuestionnaire.programmeDomicileExterieur !== 'non' && (
                        <p className="text-[11px] text-emerald-200/80">
                          Demandé par l'adhérent ({currentClient.sportQuestionnaire.lieuEntrainement}). Attribué automatiquement, modifiable ci-dessous :
                        </p>
                      )}
                      <select
                        value={chosenHomeProgramId}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          setChosenHomeProgramId(nextId);
                          updateUser(currentClient.id, { assignedHomeOutdoorProgramId: nextId || undefined });
                        }}
                        className="w-full bg-zinc-950 border border-zinc-800 hover:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-emerald-500 transition-colors"
                      >
                        <option value="">Aucun programme complémentaire</option>
                        {homeOutdoorPrograms.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.title} ({p.frequencyHebdo || p.weeklyFrequency || 2}x/sem)
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* COACH INTERNAL NOTES */}
                    <div className="space-y-2 pt-1">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                        Consignes &amp; Notes du coach :
                      </label>
                      <textarea
                        value={sportCoachNotes}
                        onChange={(e) => setSportCoachNotes(e.target.value)}
                        placeholder="Ex : Bien insister sur l'échauffement des épaules. Privilégier l'amplitude et la respiration..."
                        rows={3}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                      />
                    </div>
                  </div>

                  {/* SESSIONS & EXERCISES LIST */}
                  <div className="md:col-span-2 space-y-3">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                      Séances et exercices programmés (Club Natif Body) :
                    </span>

                    {(() => {
                      const prog = clubPrograms.find(p => p.id === chosenProgramId) || clubPrograms[0];
                      const progSessions = getProgramSessions(prog);
                      if (!prog || progSessions.length === 0) {
                        return <div className="text-zinc-500 text-xs italic">Aucune séance configurée pour ce programme.</div>;
                      }

                      return (
                        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                          {progSessions.map((sess, idx) => (
                            <div key={sess.id || idx} className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/80 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-black text-white text-xs flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-md bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[10px]">
                                    {idx + 1}
                                  </span>
                                  {sess.title || sess.name || `Séance ${idx + 1}`}
                                </span>
                                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                                  {sess.estimatedDurationMinutes || sess.estimatedDurationMin || 45} min{sess.focus ? ` • ${sess.focus}` : ''}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                {(sess.exercises || []).map((ex, eIdx) => {
                                  const resolvedName =
                                    ex.exerciseName ||
                                    ex.customExerciseName ||
                                    exercises.find(e => e.id === ex.exerciseId)?.name ||
                                    ex.exerciseId;
                                  const setsCount = Array.isArray(ex.sets) ? ex.sets.length : ex.sets;
                                  const repsLabel =
                                    ex.reps ||
                                    (Array.isArray(ex.sets) && ex.sets[0]?.targetReps ? String(ex.sets[0].targetReps) : '10-12');
                                  return (
                                    <div 
                                      key={ex.id || eIdx}
                                      className="p-2 bg-zinc-900 border border-zinc-800/80 rounded-lg text-[11px] flex items-center justify-between"
                                    >
                                      <span className="text-zinc-200 font-medium truncate">{resolvedName}</span>
                                      <span className="text-emerald-400 font-bold ml-2 shrink-0">{setsCount}x{repsLabel}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* SPORT QUESTIONNAIRES DATA */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. BILAN DE FORME INITIAL */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                    <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Bilan de Forme Initial</span>
                    </h4>
                    <span className="text-[10px] text-zinc-500">Formulaire Natif Body</span>
                  </div>

                  {currentClient.bilanDeForme ? (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-3 gap-2">
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold">Condition</span>
                          <span className="text-white font-bold">{currentClient.bilanDeForme.conditionPhysique || 'Moyenne'}</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold">Objectif</span>
                          <span className="text-white font-bold truncate block">{currentClient.bilanDeForme.objectifPrioritaire || 'Remise en forme'}</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold">Fréquence</span>
                          <span className="text-white font-bold">{currentClient.bilanDeForme.frequenceHebdo || 3}x/semaine</span>
                        </div>
                      </div>

                      <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                        <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-1">Contraintes &amp; Blessures signalées</span>
                        <span className="text-zinc-300">
                          {currentClient.bilanDeForme.aucuneContrainte 
                            ? 'Aucune blessure ou contrainte physique signalée' 
                            : (currentClient.bilanDeForme.contraintesPhysiquesDetails || 'Signalées')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-zinc-500 text-xs italic p-4 bg-zinc-950 rounded-xl text-center">
                      Aucun bilan de forme initial enregistré.
                    </div>
                  )}
                </div>

                {/* 2. QUESTIONNAIRE SPORTIF COMPLÉMENTAIRE */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                    <h4 className="text-xs font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                      <Dumbbell className="w-4 h-4" />
                      <span>Questionnaire Natif Training de l'Adhérent</span>
                    </h4>
                    <span className="text-[10px] text-zinc-500">Statut : {currentClient.sportQuestionnaireStatus || 'non défini'}</span>
                  </div>

                  {currentClient.sportQuestionnaire ? (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold">Durée séance</span>
                          <span className="text-white font-bold">{currentClient.sportQuestionnaire.dureeSeance}</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold">Approche choisie</span>
                          <span className="text-white font-bold truncate block">{currentClient.sportQuestionnaire.formatSeances || 'Équilibré'}</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold">Jours</span>
                          <span className="text-white font-bold truncate block">
                            {currentClient.sportQuestionnaire.joursPrivilegies?.join(', ') || 'Libre'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-1">Option Domicile &amp; Extérieur</span>
                          <span className="text-emerald-300 font-bold">{currentClient.sportQuestionnaire.lieuEntrainement}</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-1">Expérience en renforcement</span>
                          <span className="text-white font-semibold">{currentClient.sportQuestionnaire.pratiqueMusculation}</span>
                        </div>
                      </div>

                      {(currentClient.sportQuestionnaire.aisanceSalle || currentClient.sportQuestionnaire.niveauSuivi || currentClient.sportQuestionnaire.sportPrepa || currentClient.sportQuestionnaire.formuleCoursCollectifs) && (
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-1">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold">Profil & accompagnement</span>
                          {currentClient.sportQuestionnaire.aisanceSalle && (
                            <p className="text-zinc-300">En salle : <strong className="text-white">{currentClient.sportQuestionnaire.aisanceSalle}</strong></p>
                          )}
                          {currentClient.sportQuestionnaire.niveauSuivi && (
                            <p className="text-zinc-300">Suivi attendu : <strong className="text-white">{currentClient.sportQuestionnaire.niveauSuivi}</strong></p>
                          )}
                          {currentClient.sportQuestionnaire.formuleCoursCollectifs && (
                            <p className="text-zinc-300">Cours collectifs : <strong className="text-white">{currentClient.sportQuestionnaire.formuleCoursCollectifs === 'Oui' ? (currentClient.sportQuestionnaire.coursCollectifs || []).join(', ') || 'Oui' : 'Pas dans sa formule'}</strong></p>
                          )}
                          {currentClient.sportQuestionnaire.sportPrepa && (
                            <p className="text-zinc-300">Prépa physique : <strong className="text-white">{currentClient.sportQuestionnaire.sportPrepa}</strong></p>
                          )}
                        </div>
                      )}

                      {currentClient.sportQuestionnaire.prioritesSanteBienEtre && currentClient.sportQuestionnaire.prioritesSanteBienEtre.length > 0 && (
                        <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/20">
                          <span className="text-emerald-400 flex items-center gap-1.5 text-[10px] uppercase font-bold mb-1.5">
                            <Heart className="w-3.5 h-3.5" />
                            Priorités Santé &amp; Bien-être
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {currentClient.sportQuestionnaire.prioritesSanteBienEtre.map(item => (
                              <span key={item} className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 text-[11px] font-semibold">
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {currentClient.sportQuestionnaire.typesEntrainement && currentClient.sportQuestionnaire.typesEntrainement.length > 0 && (
                        <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-1.5">Entraînements appréciés</span>
                          <div className="flex flex-wrap gap-1.5">
                            {currentClient.sportQuestionnaire.typesEntrainement.map(t => (
                              <span key={t} className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 text-[11px] font-semibold">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-1">
                        <span className="text-zinc-500 block text-[10px] uppercase font-bold">Équipements, Cardio &amp; Mobilité</span>
                        <p className="text-white font-medium">
                          {currentClient.sportQuestionnaire.appareilsPreferes?.join(', ') || 'Selon recommandation du coach'}
                        </p>
                        <p className="text-zinc-400 text-[11px]">
                          Cardio : <strong className="text-zinc-200">{currentClient.sportQuestionnaire.inclureCardio}</strong> • Mobilité : <strong className="text-zinc-200">{currentClient.sportQuestionnaire.inclureMobilite}</strong>
                        </p>
                      </div>

                      {currentClient.sportQuestionnaire.exercicesRefuses && (
                        <div className="bg-amber-950/20 p-3 rounded-xl border border-amber-500/30 text-amber-300">
                          <span className="text-amber-400 block text-[10px] uppercase font-bold mb-1">Exercices refusés ou douloureux</span>
                          <span>{currentClient.sportQuestionnaire.exercicesRefuses}</span>
                        </div>
                      )}

                      {currentClient.sportQuestionnaire.nouvellesContraintesDetails && (
                        <div className="bg-red-950/20 p-3 rounded-xl border border-red-500/30 text-red-300">
                          <span className="text-red-400 block text-[10px] uppercase font-bold mb-1">Nouvelles contraintes signalées</span>
                          <span>{currentClient.sportQuestionnaire.nouvellesContraintesDetails}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-zinc-500 text-xs italic p-4 bg-zinc-950 rounded-xl text-center">
                      Questionnaire Natif Training en attente de soumission par l'adhérent.
                    </div>
                  )}
                </div>

              </div>

              {/* LOGS D'ENTRAÎNEMENT & RECORDS PERSONNELS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* SÉANCES VALIDÉES */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-400" />
                      <span>Historique des Séances Validées</span>
                    </h4>
                    <span className="text-xs text-emerald-400 font-bold">
                      {(workoutLogs || []).filter(l => l.userId === currentClient.id).length} séances
                    </span>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {(() => {
                      const userLogs = (workoutLogs || []).filter(l => l.userId === currentClient.id);
                      if (userLogs.length === 0) {
                        return <div className="text-zinc-500 text-xs italic text-center py-6">Aucune séance enregistrée par cet adhérent.</div>;
                      }

                      return userLogs.map(log => (
                        <div key={log.id} className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white">{log.sessionName}</span>
                            <span className="text-zinc-500 text-[10px]">{log.date}</span>
                          </div>
                          <div className="flex justify-between text-zinc-400 text-[11px]">
                            <span>Durée : {log.durationMinutes} min</span>
                            <span className="text-emerald-400 font-bold">Volume : {log.totalVolumeKg} kg</span>
                          </div>
                          {log.notes && (
                            <p className="text-zinc-400 text-[11px] italic pt-1 border-t border-zinc-800/50">"{log.notes}"</p>
                          )}
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                {/* RECORDS PERSONNELS (PRs) */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span>Records Personnels (PRs)</span>
                    </h4>
                    <span className="text-xs text-amber-400 font-bold">
                      {(personalRecords || []).filter(r => r.userId === currentClient.id).length} records
                    </span>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {(() => {
                      const userPRs = (personalRecords || []).filter(r => r.userId === currentClient.id);
                      if (userPRs.length === 0) {
                        return <div className="text-zinc-500 text-xs italic text-center py-6">Aucun record personnel enregistré.</div>;
                      }

                      return userPRs.map(pr => (
                        <div key={pr.id} className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 text-xs flex items-center justify-between">
                          <div>
                            <span className="font-bold text-white block">{pr.exerciseName}</span>
                            <span className="text-zinc-500 text-[10px]">{pr.date}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-black text-amber-400">{pr.weightKg} kg</span>
                            <span className="text-[10px] text-zinc-500 block">pour {pr.reps} reps</span>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

              </div>

            </div>
          )}

          {activeTab === 'historique' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-zinc-50 mb-4">Historique des modifications</h3>
              {clientHistory.map(log => (
                <div key={log.id} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-bold text-zinc-100">{log.authorName}</span>
                      <span className="text-xs text-zinc-500">• {log.date}</span>
                    </div>
                    <p className="text-zinc-300 text-sm">{log.description}</p>
                    {(log.oldValue || log.newValue) && (
                      <div className="mt-2 flex items-center space-x-2 text-xs font-mono bg-zinc-900 p-2 rounded inline-flex">
                        <span className="text-zinc-500 line-through">{log.oldValue}</span>
                        <span className="text-zinc-400">&rarr;</span>
                        <span className="text-emerald-400">{log.newValue}</span>
                      </div>
                    )}
                  </div>
                  <History className="w-5 h-5 text-zinc-600" />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="flex flex-col h-[500px] border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950">
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {clientMessages.length === 0 ? (
                  <div className="text-center text-zinc-500 text-sm italic py-12">
                    Aucun message échangé avec {currentClient.name} pour le moment.
                  </div>
                ) : (
                  clientMessages.map(msg => {
                    const isCoachMsg = msg.senderId !== currentClient.id;
                    return (
                      <div key={msg.id} className={`flex ${isCoachMsg ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] p-3 rounded-xl ${
                          isCoachMsg ? 'bg-emerald-600 text-white rounded-br-none' : 'bg-zinc-800 text-zinc-100 rounded-bl-none'
                        }`}>
                          <p className="text-sm">{msg.content}</p>
                          <span className={`text-[10px] mt-1 block ${isCoachMsg ? 'text-emerald-200' : 'text-zinc-400'}`}>
                            {msg.date}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!messageInput.trim()) return;
                  addMessage({
                    clientId: currentClient.id,
                    senderId: currentUser.id,
                    senderName: currentUser.name,
                    content: messageInput.trim(),
                    date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
                    read: false
                  });
                  setMessageInput('');
                }}
                className="p-3 bg-zinc-900 border-t border-zinc-800 flex items-center"
              >
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder={`Écrire un message à ${currentClient.name}...`}
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-zinc-100 focus:outline-none focus:border-emerald-500 text-sm"
                />
                <button
                  type="submit"
                  className="ml-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center gap-1.5 text-xs font-bold transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Envoyer</span>
                </button>
              </form>
            </div>
          )}

          {activeTab === 'ia' && (
            <div className="space-y-6">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-emerald-900/30 text-emerald-400 rounded-xl flex-shrink-0">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-zinc-50 mb-1">Stratégie IA pour {currentClient.name}</h3>
                    <p className="text-zinc-400 text-sm mb-4">
                      Analysez les check-ins, ajustez les calories ou modifiez le plan complet en langage naturel. 
                      L'IA proposera une mise à jour avant application.
                    </p>
                    
                    <div className="space-y-4">
                      <textarea 
                        className="w-full h-32 bg-zinc-900 border border-zinc-700 rounded-xl p-4 text-zinc-100 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                        placeholder="Ex: Le client a très faim le soir et stagne depuis 2 semaines. Baisse les glucides de 20g au profit des lipides, et ajoute 100g de légumes verts au repas du soir."
                      />
                      
                      <div className="flex justify-end">
                        <button className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors flex items-center">
                          <Zap className="w-4 h-4 mr-2" />
                          Générer une proposition
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Exemple de preview Avant/Après généré par l'IA */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">Dernière proposition IA (En attente de validation)</h4>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl opacity-70">
                    <h5 className="font-bold text-zinc-50 mb-3 flex items-center">
                      <span className="w-2 h-2 rounded-full bg-zinc-500 mr-2"></span>
                      Actuel
                    </h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-zinc-400">
                        <span>Calories (Training)</span>
                        <span>2300 kcal</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Glucides</span>
                        <span>250g</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Lipides</span>
                        <span>60g</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-emerald-950/20 border border-emerald-900/50 rounded-xl">
                    <h5 className="font-bold text-zinc-50 mb-3 flex items-center">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
                      Proposition
                    </h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-zinc-100">
                        <span>Calories (Training)</span>
                        <span className="text-emerald-400">2220 kcal</span>
                      </div>
                      <div className="flex justify-between text-zinc-100">
                        <span>Glucides</span>
                        <span className="text-emerald-400">230g (-20g)</span>
                      </div>
                      <div className="flex justify-between text-zinc-100">
                        <span>Lipides</span>
                        <span className="text-amber-400">65g (+5g)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button className="px-4 py-2 text-sm font-bold text-zinc-400 hover:text-zinc-100">
                    Rejeter
                  </button>
                  <button className="px-6 py-2 bg-zinc-100 hover:bg-white text-zinc-900 text-sm font-bold rounded-lg transition-colors">
                    Appliquer au plan
                  </button>
                </div>
              </div>
            </div>
          )}

          
          {activeTab === 'biologie' && (
            <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800">
              <h3 className="text-lg font-bold text-zinc-50 mb-4">Analyses Sanguines du client</h3>
              <p className="text-zinc-400 mb-6 text-sm">Consultez les bilans importés par votre client.</p>
              
              <div className="space-y-4">
                {/* We should show the list of blood tests here, but since the coach is in ClientProfile, we could just render BloodTestAnalyzer but it would need to know we are in "coach view" or we just render the list. Let's just render BloodTestList, but wait! BloodTestAnalyzer uses context, we can just render <BloodTestAnalyzer /> directly if we pass it no props, it reads from context. But wait, bloodTests context has all tests for the current user? Ah! AppContext bloodTests has all tests, we might need to filter by clientId. But in this local mockup we only have 1 client really. We'll just render it for now. */}
              </div>
            </div>
          )}

          {/* Nutrition tab */}
          {activeTab === 'nutrition' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
              {/* TOP SUB-NAVIGATION */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900 border border-zinc-800 p-3.5 rounded-2xl">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setNutritionSubTab('plan')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      nutritionSubTab === 'plan'
                        ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20'
                        : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Plan Alimentaire du Jour</span>
                  </button>

                  <button
                    onClick={() => setNutritionSubTab('generator')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      nutritionSubTab === 'generator'
                        ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20'
                        : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    <span>Nutrition & Générateur</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      validateAndSendNutriPlan(currentClient.id);
                      showToast();
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Valider & Envoyer le plan</span>
                  </button>
                </div>
              </div>

              {nutritionSubTab === 'plan' ? (
                <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                  <PlanDuJour clientOverride={currentClient} />
                </div>
              ) : (
                <DietGenerator client={currentClient} />
              )}
            </div>
          )}
          
          
          {activeTab === 'suivi' && (
            <div className="space-y-8">
               
               {/* Check-ins Hebdomadaires */}
               <div>
                 <h3 className="text-xl font-bold text-zinc-50 border-b border-zinc-800 pb-2 mb-4">Check-ins Hebdomadaires</h3>
                 <div className="space-y-4">
                   <CheckInsList clientId={currentClient.id} />
                 </div>
               </div>

               <EcartsList clientId={currentClient.id} />
               {/* Historique des Pesées et Photos (Trackings) */}
               <div>
                 <h3 className="text-xl font-bold text-zinc-50 border-b border-zinc-800 pb-2 mb-4">Historique (Poids, Mensurations & Photos)</h3>
                 <div className="space-y-4">
                   <WeeklyHistoryList clientId={currentClient.id} />
                 </div>
               </div>

            </div>
          )}

        </div>
      </div>

      {/* MODAL GESTION DES MODULES */}
      {showManageModulesModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowManageModulesModal(false)}
        >
          <div 
            className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">
                  Gestion des modules adhérent
                </span>
                <h3 className="text-2xl font-black text-white">
                  {currentClient.name}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">{currentClient.email}</p>
              </div>
              <button 
                onClick={() => setShowManageModulesModal(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl bg-zinc-800/60 hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Natif Food */}
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-emerald-400" />
                    Module Natif Food (Nutrition)
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                    currentClient.hasNatifFood !== false && currentClient.hasNutriCoaching !== false
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
                  }`}>
                    {currentClient.hasNatifFood !== false && currentClient.hasNutriCoaching !== false ? 'Actif' : 'Désactivé'}
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  {currentClient.hasNatifFood !== false && currentClient.hasNutriCoaching !== false
                    ? 'Le plan alimentaire est actif pour cet adhérent.'
                    : 'Le plan alimentaire est réinitialisé et désactivé.'}
                </p>
                <div className="pt-2">
                  {currentClient.hasNatifFood !== false && currentClient.hasNutriCoaching !== false ? (
                    <button
                      onClick={() => {
                        removeUserNatifFood(currentClient.id);
                        setShowManageModulesModal(false);
                      }}
                      className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold rounded-xl transition-all flex items-center gap-2"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Supprimer / Désactiver Natif Food</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        activateUserNatifFood(currentClient.id);
                        setShowManageModulesModal(false);
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Activer le module Natif Food</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Natif Training */}
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white flex items-center gap-2">
                    <Dumbbell className="w-4 h-4 text-blue-400" />
                    Module Natif Training (Sport)
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                    currentClient.hasNatifTraining !== false && currentClient.hasNatifBody !== false
                      ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                      : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
                  }`}>
                    {currentClient.hasNatifTraining !== false && currentClient.hasNatifBody !== false ? 'Actif' : 'Désactivé'}
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  {currentClient.hasNatifTraining !== false && currentClient.hasNatifBody !== false
                    ? 'L’adhérent a accès aux séances et programmes sportifs.'
                    : 'L’adhérent n’a pas accès au module sportif.'}
                </p>
                <div className="pt-2">
                  {currentClient.hasNatifTraining !== false && currentClient.hasNatifBody !== false ? (
                    <button
                      onClick={() => {
                        removeUserNatifTraining(currentClient.id);
                        setShowManageModulesModal(false);
                      }}
                      className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 text-xs font-bold rounded-xl transition-all flex items-center gap-2"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Supprimer / Désactiver Natif Training</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        activateUserNatifTraining(currentClient.id);
                        setShowManageModulesModal(false);
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Activer le module Natif Training</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowManageModulesModal(false)}
                className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition-all"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PERMISSIONS & CADENAS ADHERENT */}
      {showPermissionsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowPermissionsModal(false)}
        >
          <div
            className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block mb-1">
                  Cadenas & Permissions adhérent
                </span>
                <h3 className="text-xl font-black text-white">{currentClient.name}</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Les cadenas empêchent uniquement l'adhérent de modifier lui-même ces valeurs. En tant qu'administrateur, vous conservez toujours un accès total sans blocage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPermissionsModal(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl bg-zinc-800/60 hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Mode d'autonomie global</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'locked', label: 'Verrouillé' },
                  { id: 'semi', label: 'Personnalisé' },
                  { id: 'autonomous', label: 'Autonome' }
                ].map(mode => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleUpdateSettings({ permissionMode: mode.id as any })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors ${
                      (clientSettings.permissionMode || 'semi') === mode.id
                        ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                        : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Verrous détaillés (côté adhérent)</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: 'baseKcal', label: 'Objectif Calories (kcal)' },
                  { id: 'proteinTarget', label: 'Cible Protéines' },
                  { id: 'carbsTarget', label: 'Cible Glucides' },
                  { id: 'fatTarget', label: 'Cible Lipides' },
                  { id: 'pmm_soir', label: 'Choix Prep My Meal' },
                  { id: 'meal_matin', label: 'Repas Matin' },
                  { id: 'meal_midi', label: 'Repas Midi' },
                  { id: 'meal_soir', label: 'Repas Soir' },
                ].map(perm => {
                  const gp = clientSettings.granularPermissions || {
                    baseKcal: true, proteinTarget: true, carbsTarget: true, fatTarget: true,
                    meal_matin: false, meal_midi: false, meal_soir: false, pmm_soir: true, supplements: false, freeMeals: false
                  };
                  const isValLocked = Boolean((gp as any)[perm.id]);
                  return (
                    <button
                      key={perm.id}
                      type="button"
                      onClick={() => handleUpdateSettings({
                        granularPermissions: { ...gp, [perm.id]: !isValLocked }
                      })}
                      className={`p-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                        isValLocked
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span>{perm.label}</span>
                      {isValLocked ? <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <Unlock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowPermissionsModal(false)}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMATION SUPPRESSION PROFIL */}
      {showDeleteConfirmModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowDeleteConfirmModal(false)}
        >
          <div 
            className="bg-zinc-900 border border-red-500/30 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-red-400">
              <div className="p-3 bg-red-500/10 rounded-2xl border border-red-500/20">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Supprimer ce profil ?</h3>
                <p className="text-xs text-zinc-400">{currentClient.name} • {currentClient.email}</p>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Êtes-vous sûr de vouloir supprimer définitivement le profil de <strong>{currentClient.name}</strong> ? Cette action efface toutes ses données, ses messages et son historique de l'application.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowDeleteConfirmModal(false)}
                className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold transition-all"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  deleteUser(currentClient.id);
                  setShowDeleteConfirmModal(false);
                  onBack();
                }}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black transition-all shadow-lg shadow-red-600/30 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirmer la suppression</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SportAiProposal: React.FC<{ client: User; programs: any[]; onApply: (id: string) => void }> = ({ client, programs, onApply }) => {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [result, setResult] = React.useState<any>(null);
  const run = async () => {
    setLoading(true); setError('');
    try {
      const r = await fetch('/api/suggest-sport-program', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member: { prenom: client.name?.split(' ')[0] },
          bilan: client.bilanDeForme,
          questionnaire: client.sportQuestionnaire,
          programs: programs.map(p => ({ id: p.id, titre: p.title, objectif: p.objective, niveau: p.level, frequence: p.frequencyHebdo || p.weeklyFrequency, description: (p.description || '').slice(0, 300) })),
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Erreur');
      setResult(data);
    } catch (e: any) {
      setError(e.message || 'Proposition impossible');
    } finally {
      setLoading(false);
    }
  };
  const chosen = result && programs.find(p => p.id === result.programId);
  const Line = ({ label, value }: { label: string; value?: string }) =>
    value ? <p className="text-xs text-zinc-300"><strong className="text-white">{label} :</strong> {value}</p> : null;
  return (
    <div className="mb-6 bg-gradient-to-br from-emerald-500/10 to-zinc-950 border border-emerald-500/25 rounded-2xl p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-black uppercase tracking-widest text-emerald-400 block">Proposition IA</span>
          <p className="text-xs text-zinc-400">Construite à partir de toutes les réponses du bilan de forme et du questionnaire Natif Training.</p>
        </div>
        <button onClick={run} disabled={loading || (!client.sportQuestionnaire && !client.bilanDeForme)}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 text-xs font-black whitespace-nowrap">
          {loading ? 'Analyse en cours…' : result ? 'Relancer' : 'Proposer un programme'}
        </button>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      {result && (
        <div className="space-y-2 pt-2 border-t border-zinc-800">
          <p className="text-sm text-white font-bold">
            {chosen ? `Programme conseillé : ${chosen.title}` : 'Aucun programme existant ne convient : à créer sur mesure.'}
          </p>
          <Line label="Pourquoi" value={result.pourquoi} />
          <Line label="Fréquence" value={result.frequence} />
          <Line label="Jours" value={result.jours} />
          <Line label="Séance type" value={result.structureSeance} />
          <Line label="Cardio" value={result.cardio} />
          <Line label="Mobilité" value={result.mobilite} />
          <Line label="Cours collectifs" value={result.coursCollectifs} />
          <Line label="Domicile / extérieur" value={result.domicileExterieur} />
          <Line label="Accompagnement" value={result.accompagnement} />
          {Array.isArray(result.vigilance) && result.vigilance.length > 0 && (
            <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl p-2.5">
              <strong>Vigilance :</strong> {result.vigilance.join(' • ')}
            </div>
          )}
          {Array.isArray(result.reponsesUtilisees) && result.reponsesUtilisees.length > 0 && (
            <details className="text-xs text-zinc-400">
              <summary className="cursor-pointer text-zinc-300 font-semibold">Comment chaque réponse est utilisée</summary>
              <ul className="list-disc pl-5 mt-1 space-y-0.5">{result.reponsesUtilisees.map((r: string) => <li key={r}>{r}</li>)}</ul>
            </details>
          )}
          {chosen && (
            <button onClick={() => onApply(chosen.id)} className="mt-1 px-4 py-2 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-black">
              Attribuer ce programme
            </button>
          )}
        </div>
      )}
    </div>
  );
};

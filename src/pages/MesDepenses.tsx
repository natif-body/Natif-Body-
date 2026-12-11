import React, { useState, useEffect } from 'react';
import { 
  Activity, ArrowRight, Flame, Heart, Zap, History,
  Check, X, RefreshCw, ChevronLeft, BicepsFlexed, Footprints,
  Bike, Target
} from 'lucide-react';
import { useAppContext } from '../store/AppContext';
import { v4 as uuidv4 } from 'uuid';
import { Activity as ActivityType, MealPlanConfig } from '../types';

export const MesDepenses: React.FC = () => {
  const { currentUser, mealPlans, foods, tracking, settings, addActivity, updateActivity, updateMealPlan, deleteActivity, activities } = useAppContext();
  
  const [description, setDescription] = useState('');
  const [quickActivity, setQuickActivity] = useState<string | null>(null);
  const [duration, setDuration] = useState<string>('');
  const [intensity, setIntensity] = useState<'Légère' | 'Modérée' | 'Intense' | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [estimatedActivity, setEstimatedActivity] = useState<ActivityType | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [recalculatedPlan, setRecalculatedPlan] = useState<MealPlanConfig | null>(null);
  
  const [isRefining, setIsRefining] = useState(false);
  const [precisionText, setPrecisionText] = useState('');
  const [isRefiningLoading, setIsRefiningLoading] = useState(false);

  const activePlan = mealPlans.find(m => m.id === 'mp_sans_pmm_t') || mealPlans[0]; 

  const handleProcess = async (precision?: string) => {
    if (!description && !quickActivity) return;
    
    if (precision) setIsRefiningLoading(true); else setIsLoading(true);
    
    try {
      const textToAnalyze = quickActivity 
        ? `${quickActivity}. \${description}` 
        : description;

      const finalDescription = precision ? textToAnalyze + '\\nPrécision supplémentaire : ' + precision : textToAnalyze;

      // 1. Estimation
      const estResponse = await fetch('/api/estimate-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: finalDescription, 
          weight: settings.weightKg || 70,
          age: settings.age || 30,
          gender: settings.gender || 'M',
          duration: duration ? parseInt(duration) : undefined,
          intensity,
          activityType: quickActivity
        })
      });

      if (!estResponse.ok) throw new Error("Erreur réseau lors de l'estimation");
      const estData = await estResponse.json();
      if (estData.error) throw new Error(estData.error);
      
      const actObj: ActivityType = {
        id: estimatedActivity && precision ? estimatedActivity.id : uuidv4(),
        clientId: currentUser.id,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString(),
        description: finalDescription,
        activityType: estData.activityType,
        duration: estData.duration,
        intensity: estData.intensity as any,
        kcal: estData.kcal || 0,
        confidence: estData.confidence || 'approximative',
        source: 'Calcul Natif Food',
        status: 'Intégrée au bilan'
      };
      
      setEstimatedActivity(actObj);
      
      // We don't recalculate the plan automatically here yet. 
      // We wait for the user to decide in the popup.
      
      setShowPopup(true);
    } catch (error) {
      console.error(error);
      alert("Une erreur s'est produite lors de l'analyse.");
    } finally {
      setIsLoading(false);
      setIsRefiningLoading(false);
      if (precision) { setIsRefining(false); setPrecisionText(''); }
    }
  };

  const handleRecalculatePlan = async () => {
    if (!estimatedActivity) return;
    setIsLoading(true);
    try {
      // Logic for recalculating plan based on activity
      const eatenKcal = 0, eatenP = 0, eatenC = 0, eatenF = 0; // Simplified for demo
      const targetMacros = { kcal: settings.baseKcal, protein: settings.proteinTarget, carbs: settings.carbsTarget || 0, fat: settings.fatsTarget || 0 };
      
      // Determine reintegration factor (e.g. 50% for moderate/intense)
      let factor = 0;
      if (estimatedActivity.intensity === 'Intense') factor = 0.75;
      else if (estimatedActivity.intensity === 'Modérée') factor = 0.5;
      else if (estimatedActivity.intensity === 'Légère') factor = 0.25;
      
      const activityKcalToReintegrate = Math.round(estimatedActivity.kcal * factor);

      const basePlanStr = JSON.stringify(activePlan);
      const availableFoodsStr = foods.filter(f => settings.allowedFoodIds?.includes(f.id)).map(f => `\${f.name} (\${f.kcal}kcal/100g)`).join(', ');

      const recResponse = await fetch('/api/recalculate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetKcal: targetMacros.kcal, targetP: targetMacros.protein, targetC: targetMacros.carbs, targetF: targetMacros.fat,
          eatenKcal, eatenP, eatenC, eatenF,
          extraKcal: 0, extraP: 0, extraC: 0, extraF: 0, // Assume 0 extras for this demo
          activityKcal: activityKcalToReintegrate,
          basePlanStr, availableFoodsStr
        })
      });
      
      if (!recResponse.ok) throw new Error('Erreur lors du recalcul');
      const recData = await recResponse.json();
      
      const mergedData = { ...recData };
      
      const actObj = { ...estimatedActivity, recalculatedPlan: mergedData, appliedFactor: factor, status: 'Plan rééquilibré' as const };
      
      addActivity(actObj);
      updateMealPlan(activePlan.id, mergedData);
      window.location.href = '/';
      
    } catch (e) {
      console.error(e);
      alert("Erreur lors de l'adaptation du plan.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeepPlan = () => {
    if (!estimatedActivity) return;
    const actObj = { ...estimatedActivity, status: 'Sans modification du plan' as const };
    addActivity(actObj);
    window.location.href = '/';
  };

  const quickActivities = [
    { id: 'Marche', icon: <Footprints className="w-5 h-5" /> },
    { id: 'Course', icon: <Activity className="w-5 h-5" /> },
    { id: 'Vélo', icon: <Bike className="w-5 h-5" /> },
    { id: 'Musculation', icon: <BicepsFlexed className="w-5 h-5" /> },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-32">
      <div className="flex flex-col items-center justify-center space-y-4 mb-8 text-center mt-6">
        <div className="w-16 h-16 bg-blue-500/10 rounded-3xl flex items-center justify-center border border-blue-500/20 shadow-lg shadow-blue-500/10">
          <Flame className="w-8 h-8 text-blue-500" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Ajoute ton activité physique</h1>
          <p className="text-zinc-400 mt-2 text-sm max-w-md mx-auto">Enregistre une activité et découvre son impact estimé sur ta journée.</p>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden group transition-all duration-300 hover:border-zinc-700">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 transition-all duration-500 group-hover:bg-blue-500/10"></div>
        
        <div className="relative z-10 space-y-6">
          <div>
            <label className="block text-sm font-bold text-zinc-100 mb-3">Raccourcis d'activités</label>
            <div className="grid grid-cols-4 gap-2">
              {quickActivities.map(act => (
                <button
                  key={act.id}
                  onClick={() => setQuickActivity(act.id)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all \${quickActivity === act.id ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:bg-zinc-800'}`}
                >
                  {act.icon}
                  <span className="text-xs font-medium mt-2">{act.id}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-zinc-100 mb-2">Quelle activité as-tu faite ?</label>
              <textarea 
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Ex: 30 minutes de vélo elliptique à haute intensité..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-zinc-100 placeholder-zinc-600 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none min-h-[100px]"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-zinc-100 mb-2">Durée (min)</label>
                <input 
                  type="number"
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  placeholder="Ex: 45"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 focus:ring-blue-500/50 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-zinc-100 mb-2">Intensité</label>
                <select 
                  value={intensity || ''}
                  onChange={e => setIntensity(e.target.value as any)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 focus:ring-blue-500/50 focus:border-blue-500"
                >
                  <option value="">Sélectionner</option>
                  <option value="Légère">Légère (Effort facile)</option>
                  <option value="Modérée">Modérée (Respiration accélérée)</option>
                  <option value="Intense">Intense (Conversation difficile)</option>
                </select>
              </div>
            </div>
          </div>

          <button 
            onClick={() => handleProcess()}
            disabled={(!description && !quickActivity) || isLoading}
            className="w-full py-4 bg-white text-black font-bold rounded-2xl hover:bg-zinc-200 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
          >
            {isLoading ? <RefreshCw className="w-5 h-5 animate-spin mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
            {isLoading ? 'Analyse en cours...' : 'Estimer ma dépense'}
          </button>
        </div>
      </div>
      
      {/* Historique simple */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white flex items-center mb-4"><History className="w-5 h-5 mr-2 text-zinc-500"/> Historique</h3>
        {activities?.length > 0 ? (
          <div className="space-y-3">
             {activities.slice().reverse().map(act => (
               <div key={act.id} className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex justify-between items-center">
                 <div>
                   <p className="font-bold text-zinc-100 text-sm">{act.activityType || 'Activité'}</p>
                   <p className="text-xs text-zinc-500 mt-1">{act.duration} min • {act.intensity}</p>
                 </div>
                 <div className="text-right">
                   <p className="text-blue-400 font-bold">{Math.round(act.kcal || 0)} kcal</p>
                   <p className="text-[10px] text-zinc-600 uppercase tracking-wider">{act.status}</p>
                 </div>
               </div>
             ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-500 text-center py-4">Aucune dépense enregistrée aujourd'hui.</p>
        )}
      </div>

      {showPopup && estimatedActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95">
            
            <div className="p-6 bg-zinc-950 border-b border-zinc-800 text-center relative">
              <div className="mx-auto w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mb-3">
                <Target className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold text-zinc-50 mb-1">Dépense estimée</h3>
              <p className="text-sm text-zinc-400">Voici l'impact de ton activité sur la journée.</p>
              <button onClick={() => setShowPopup(false)} className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-white bg-zinc-900 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Activity Box */}
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <p className="text-xs text-blue-500 font-bold uppercase tracking-wider mb-2">Activité identifiée</p>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-zinc-100 text-lg">{estimatedActivity.activityType || 'Activité'}</p>
                    <p className="text-sm text-zinc-400 mt-1">{estimatedActivity.duration} min • {estimatedActivity.intensity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-400 text-2xl">{Math.round(estimatedActivity.kcal || 0)} kcal</p>
                  </div>
                </div>
                
                {!isRefining ? (
                  <div className="mt-4 pt-3 border-t border-zinc-800/50 flex justify-between items-center">
                    <p className="text-xs text-zinc-600 italic">* Modifier l'estimation ?</p>
                    <button 
                      onClick={() => setIsRefining(true)}
                      className="text-xs font-medium text-blue-500 hover:text-blue-400 flex items-center bg-blue-500/10 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Apporter une précision
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 pt-3 border-t border-zinc-800/50 space-y-3 animate-in fade-in slide-in-from-top-2">
                    <textarea
                      value={precisionText}
                      onChange={e => setPrecisionText(e.target.value)}
                      placeholder="Ex: J'ai monté beaucoup de côtes..."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-100 focus:ring-blue-500 focus:border-blue-500"
                      rows={2}
                    />
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => setIsRefining(false)}
                        className="flex-1 py-2 bg-zinc-800 text-zinc-300 text-xs font-bold rounded-lg hover:bg-zinc-700"
                      >
                        Annuler
                      </button>
                      <button 
                        onClick={() => handleProcess(precisionText)}
                        disabled={!precisionText || isRefiningLoading}
                        className="flex-1 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-500 flex items-center justify-center disabled:opacity-50"
                      >
                        {isRefiningLoading ? <RefreshCw className="w-3 h-3 animate-spin mr-1" /> : null}
                        Recalculer
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-sm font-bold text-zinc-100 text-center">Souhaites-tu adapter la suite de ton plan ?</p>
                <div className="flex flex-col space-y-2">
                  <button 
                    onClick={handleRecalculatePlan}
                    disabled={isLoading}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors flex justify-center items-center"
                  >
                    {isLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : 'Rééquilibrer mon plan'}
                  </button>
                  <button 
                    onClick={handleKeepPlan}
                    className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded-xl transition-colors"
                  >
                    Conserver mon plan actuel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

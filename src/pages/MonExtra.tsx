import React, { useState } from 'react';
import { Camera, Image as ImageIcon, ArrowRight, AlertTriangle, Check, X, RefreshCw } from 'lucide-react';
import { useAppContext } from '../store/AppContext';
import { ExtraMeal, MealPlanConfig } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const MonExtra: React.FC = () => {
  const { currentUser, settings, addExtra, mealPlans, updateMealPlan, foods } = useAppContext();
  
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [consumedMeals, setConsumedMeals] = useState<Record<string, 'pas_consomme' | 'totalement' | 'partiellement'>>({});
  const [partialMeals, setPartialMeals] = useState<Record<string, number>>({});

  const [showPopup, setShowPopup] = useState(false);
  const [estimatedExtra, setEstimatedExtra] = useState<any>(null);
  const [recalculatedPlan, setRecalculatedPlan] = useState<MealPlanConfig | null>(null);
  const [isRefining, setIsRefining] = useState(false);
  const [precisionText, setPrecisionText] = useState('');
  const [isRefiningLoading, setIsRefiningLoading] = useState(false);

  const targetMacros = { kcal: settings.baseKcal, protein: settings.proteinTarget, carbs: settings.carbsTarget || 0, fat: settings.fatsTarget || 0 };
  const activePlan = mealPlans.find(m => m.id === 'mp_sans_pmm_t') || mealPlans[0]; 

  const mealsConfig = {
    matin: [
      { key: 'wheyG', label: 'Whey isolate Nutripure', unit: 'g' },
      { key: 'avoineG', label: "Flocons d'avoine", unit: 'g' },
      { key: 'fruitsRougesG', label: 'Fruits rouges', unit: 'g' },
      { key: 'bjorgMl', label: 'Bjorg amande-noisette', unit: 'ml' }
    ],
    midi: [
      { key: 'bananeG', label: 'Banane', unit: 'g' },
      { key: 'painSeigleG', label: 'Pain complet seigle', unit: 'g' },
      { key: 'beurreCacahuetesG', label: 'Beurre de cacahuètes', unit: 'g' }
    ],
    soir: [
      { key: 'skyrG', label: 'Skyr 0%', unit: 'g' },
      { key: 'soupeMl', label: 'Soupe légumes', unit: 'ml' },
      { key: 'huileOliveG', label: "Huile d'olive", unit: 'g' }
    ]
  };

  const mealsList = [
    { id: 'matin', label: 'Matin (Shaker & Flocons)' },
    { id: 'midi', label: 'Midi & Pré-entraînement' },
    { id: 'soir', label: 'Soir (Skyr & Soupe)' }
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handlePartialChange = (key: string, value: string) => {
    setPartialMeals(prev => ({ ...prev, [key]: Number(value) }));
  };

  const handleProcess = async (precision?: string) => {
    if (!description && !image) return;
    if (precision) setIsRefiningLoading(true); else setIsLoading(true);
    setError(null);
    try {
      // 1. Estimation de l'extra
      const estResponse = await fetch('/api/estimate-extra', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: precision ? description + '\nPrécision supplémentaire : ' + precision : description, imageBase64: image })
      });
      if (!estResponse.ok) throw new Error("Erreur réseau lors de l'estimation");
      const estData = await estResponse.json();
      if (estData.error) throw new Error(estData.error);
      
      const extraObj = {
        id: uuidv4(),
        clientId: currentUser.id,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString(),
        description,
        photoUrl: image || undefined,
        itemsIdentified: estData.itemsIdentified || [],
        kcal: estData.kcal || 0,
        protein: estData.protein || 0,
        carbs: estData.carbs || 0,
        fat: estData.fat || 0,
        confidence: estData.confidence || 'approximative',
        mealsConsumedBefore: [],
        status: 'applied'
      };
      setEstimatedExtra(extraObj);

      // 2. Calcul du rééquilibrage
      let eatenKcal = 0, eatenP = 0, eatenC = 0, eatenF = 0;
      
      const getMacrosForFood = (key: string, amount: number) => {
         let foodId = '';
         if (key === 'wheyG') foodId = 'f_whey';
         if (key === 'avoineG') foodId = 'f_avoine';
         if (key === 'fruitsRougesG') foodId = 'f_fruits_rouges';
         if (key === 'bjorgMl') foodId = 'f_bjorg';
         if (key === 'bananeG') foodId = 'f_banane';
         if (key === 'painSeigleG') foodId = 'f_pain_seigle';
         if (key === 'beurreCacahuetesG') foodId = 'f_beurre_cacahuetes';
         if (key === 'skyrG') foodId = 'f_skyr';
         if (key === 'soupeMl') foodId = 'f_soupe';
         if (key === 'huileOliveG') foodId = 'f_huile_olive';
         
         const f = foods.find(x => x.id === foodId);
         if (!f) return { kcal: 0, p: 0, c: 0, f: 0 };
         const ratio = amount / (f.unit === 'portion' ? 1 : 100);
         return { kcal: f.kcal * ratio, p: f.protein * ratio, c: f.carbs * ratio, f: f.fat * ratio };
      };

      ['matin', 'midi', 'soir'].forEach(mealId => {
        const state = consumedMeals[mealId] || 'pas_consomme';
        if (state === 'pas_consomme') return;
        
        const config = mealsConfig[mealId as keyof typeof mealsConfig];
        config.forEach(item => {
          const planAmount = (activePlan as any)[item.key] || 0;
          let actualAmount = 0;
          if (state === 'totalement') {
            actualAmount = planAmount;
          } else if (state === 'partiellement') {
            actualAmount = partialMeals[item.key] !== undefined ? partialMeals[item.key] : planAmount;
          }
          const macros = getMacrosForFood(item.key, actualAmount);
          eatenKcal += macros.kcal;
          eatenP += macros.p;
          eatenC += macros.c;
          eatenF += macros.f;
        });
      });

      const basePlanStr = JSON.stringify(activePlan);
      const availableFoodsStr = foods.filter(f => settings.allowedFoodIds?.includes(f.id)).map(f => `${f.name} (${f.kcal}kcal/100g)`).join(', ');

      const recResponse = await fetch('/api/recalculate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetKcal: targetMacros.kcal, targetP: targetMacros.protein, targetC: targetMacros.carbs, targetF: targetMacros.fat,
          eatenKcal, eatenP, eatenC, eatenF,
          extraKcal: extraObj.kcal, extraP: extraObj.protein, extraC: extraObj.carbs, extraF: extraObj.fat,
          basePlanStr, availableFoodsStr
        })
      });
      
      if (!recResponse.ok) throw new Error('Erreur lors du recalcul');
      const recData = await recResponse.json();
      
      const mergedData = { ...recData };
      ['matin', 'midi', 'soir'].forEach(mealId => {
        const state = consumedMeals[mealId] || 'pas_consomme';
        if (state !== 'pas_consomme') {
          const config = mealsConfig[mealId as keyof typeof mealsConfig];
          config.forEach(item => {
             const planAmount = (activePlan as any)[item.key] || 0;
             if (state === 'totalement') mergedData[item.key] = planAmount;
             if (state === 'partiellement') mergedData[item.key] = partialMeals[item.key] !== undefined ? partialMeals[item.key] : planAmount;
          });
        }
      });

      setRecalculatedPlan({
        ...activePlan,
        ...mergedData,
        id: activePlan.id,
      });

      // 3. Show Validation Popup
      setShowPopup(true);

    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setIsLoading(false);
      setIsRefiningLoading(false);
      if (precision) { setIsRefining(false); setPrecisionText(''); }
    }
  };

  const applyPlan = () => {
    if (estimatedExtra && recalculatedPlan) {
      addExtra({ ...estimatedExtra, recalculatedPlan } as ExtraMeal);
      updateMealPlan(activePlan.id, recalculatedPlan);
      window.location.href = '/'; 
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-32">
      <div className="flex items-center space-x-3 mb-2">
        <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20">
          <ImageIcon className="w-6 h-6 text-emerald-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-zinc-50">Mon extra</h2>
          <p className="text-zinc-400 text-sm mt-1">Ajoute ce que tu as consommé et rééquilibre la suite de ta journée.</p>
        </div>
      </div>
      
      <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-4 text-sm text-emerald-400/90 italic">
        À utiliser occasionnellement, idéalement 0 à 2 fois par semaine.
      </div>

      <div className="space-y-6">
        {/* SECTION 1 */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-zinc-100 flex items-center">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mr-3 text-sm">1</span> 
            Ton extra
          </h3>
          
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Décris ce que tu as mangé ou bu</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Ex: Une pizza 4 fromages entière, ou une part de tiramisu avec un café..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-zinc-100 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                rows={3}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Photo (optionnel, pour plus de précision)</label>
              <div className="flex items-center space-x-4">
                <label className="flex flex-col items-center justify-center py-4 px-6 bg-zinc-950 border border-zinc-800 border-dashed rounded-xl cursor-pointer hover:bg-zinc-800/50 transition-colors">
                  <Camera className="w-6 h-6 text-zinc-500 mb-1" />
                  <span className="text-xs text-zinc-400">Ajouter une photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
                {image && (
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-zinc-700">
                    <img src={image} alt="Upload" className="w-full h-full object-cover" />
                    <button onClick={() => setImage(null)} className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-black transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2 */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-zinc-100 flex items-center mb-4">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mr-3 text-sm">2</span> 
            Où en es-tu dans ton plan ?
          </h3>
          
          <button 
            onClick={() => {
              const newObj: any = {}; mealsList.forEach(m => newObj[m.id] = 'pas_consomme'); setConsumedMeals(newObj);
            }}
            className="w-full py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors mb-4"
          >
            Je n'ai encore rien mangé de mon plan
          </button>
          
          <div className="space-y-3">
            {mealsList.map(meal => (
              <div key={meal.id} className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl">
                <p className="font-bold text-zinc-100 mb-3 text-sm">{meal.label}</p>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => setConsumedMeals({...consumedMeals, [meal.id]: 'pas_consomme'})}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-colors ${consumedMeals[meal.id] === 'pas_consomme' || !consumedMeals[meal.id] ? 'bg-zinc-800 border-zinc-600 text-zinc-50' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}
                  >
                    Pas encore
                  </button>
                  <button 
                    onClick={() => {
                       setConsumedMeals({...consumedMeals, [meal.id]: 'partiellement'});
                       const config = mealsConfig[meal.id as keyof typeof mealsConfig];
                       const newPartials = { ...partialMeals };
                       config.forEach(item => {
                         if (newPartials[item.key] === undefined) {
                           newPartials[item.key] = (activePlan as any)[item.key] || 0;
                         }
                       });
                       setPartialMeals(newPartials);
                    }}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-colors ${consumedMeals[meal.id] === 'partiellement' ? 'bg-amber-950/50 border-amber-900 text-amber-400' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}
                  >
                    Partiellement
                  </button>
                  <button 
                    onClick={() => setConsumedMeals({...consumedMeals, [meal.id]: 'totalement'})}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-colors ${consumedMeals[meal.id] === 'totalement' ? 'bg-emerald-950/50 border-emerald-900 text-emerald-400' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}
                  >
                    Totalement
                  </button>
                </div>

                {consumedMeals[meal.id] === 'partiellement' && (
                  <div className="mt-4 space-y-3 border-t border-zinc-800 pt-3">
                     <p className="text-xs text-zinc-500 mb-2">Ajuste les quantités que tu as réellement mangées :</p>
                     {mealsConfig[meal.id as keyof typeof mealsConfig].map(item => {
                       const planValue = (activePlan as any)[item.key] || 0;
                       if (planValue === 0) return null;
                       return (
                         <div key={item.key} className="flex justify-between items-center bg-zinc-900 p-2 rounded-lg">
                           <span className="text-sm text-zinc-300">{item.label} <span className="text-xs text-zinc-600">(Prévu: {planValue}{item.unit})</span></span>
                           <div className="flex items-center space-x-2">
                             <input 
                               type="number" 
                               value={partialMeals[item.key] !== undefined ? partialMeals[item.key] : planValue}
                               onChange={(e) => handlePartialChange(item.key, e.target.value)}
                               className="w-16 bg-zinc-800 border border-zinc-700 rounded-md px-2 py-1 text-sm text-white text-right focus:border-emerald-500 focus:outline-none"
                             />
                             <span className="text-xs text-zinc-500">{item.unit}</span>
                           </div>
                         </div>
                       );
                     })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-950/50 border border-red-900 text-red-400 p-4 rounded-xl flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Floating Bottom Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-zinc-950/90 backdrop-blur-md border-t border-zinc-800 z-40">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => handleProcess()}
            disabled={(!description && !image) || isLoading}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center transition-colors shadow-lg shadow-emerald-900/20"
          >
            {isLoading ? <RefreshCw className="w-5 h-5 animate-spin mr-2" /> : <RefreshCw className="w-5 h-5 mr-2" />}
            {isLoading ? 'Calcul magique en cours...' : 'Rééquilibrer ma journée'}
          </button>
        </div>
      </div>

      {/* POPUP VALIDATION */}
      {showPopup && estimatedExtra && recalculatedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95">
            
            <div className="p-6 bg-zinc-950 border-b border-zinc-800 text-center relative">
              <div className="mx-auto w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mb-3">
                <Check className="w-6 h-6 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold text-zinc-50 mb-1">C'est prêt !</h3>
              <p className="text-sm text-zinc-400">Voici l'estimation et ton nouveau plan pour la suite de la journée.</p>
              <button onClick={() => setShowPopup(false)} className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-white bg-zinc-900 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Extra Box */}
              {/* Extra Box */}
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <p className="text-xs text-emerald-500 font-bold uppercase tracking-wider mb-2">Ton extra estimé</p>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-zinc-100">{estimatedExtra.itemsIdentified?.join(', ') || 'Extra'}</p>
                    <p className="text-sm text-zinc-400 mt-1">{estimatedExtra.protein}g P • {estimatedExtra.carbs}g G • {estimatedExtra.fat}g L</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-400 text-xl">{Math.round(estimatedExtra.kcal || 0)} kcal</p>
                  </div>
                </div>
                {!isRefining ? (
                  <div className="mt-4 pt-3 border-t border-zinc-800/50 flex justify-between items-center">
                    <p className="text-xs text-zinc-600 italic">* L'IA s'est trompée ?</p>
                    <button 
                      onClick={() => setIsRefining(true)}
                      className="text-xs font-medium text-emerald-500 hover:text-emerald-400 flex items-center bg-emerald-500/10 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Apporter une précision
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 pt-3 border-t border-zinc-800/50 space-y-3 animate-in fade-in slide-in-from-top-2">
                    <textarea
                      value={precisionText}
                      onChange={e => setPrecisionText(e.target.value)}
                      placeholder="Ex: C'était une demi pizza, j'ai pris de la mayo..."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-100 focus:ring-emerald-500 focus:border-emerald-500"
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
                        className="flex-1 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-500 flex items-center justify-center disabled:opacity-50"
                      >
                        {isRefiningLoading ? <RefreshCw className="w-3 h-3 animate-spin mr-1" /> : null}
                        {isRefiningLoading ? 'Recalcul...' : 'Mettre à jour'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Plan Box */}
              <div className="border border-zinc-800 rounded-xl overflow-hidden">
                <div className="bg-zinc-950 p-3 border-b border-zinc-800">
                  <p className="font-bold text-zinc-100 text-sm">Suite de ton plan ajustée</p>
                </div>
                <div className="p-4 bg-zinc-900/50 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-300">Avoine</span>
                    <span className="font-bold text-emerald-400">{recalculatedPlan.avoineG} g</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-300">Skyr 0%</span>
                    <span className="font-bold text-emerald-400">{recalculatedPlan.skyrG} g</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-300">Beurre de cacahuètes</span>
                    <span className="font-bold text-amber-500">{recalculatedPlan.beurreCacahuetesG} g</span>
                  </div>
                  <div className="pt-3 mt-3 border-t border-zinc-800 text-xs text-zinc-500 leading-relaxed">
                    Les repas que tu as déclarés comme "déjà consommés" n'ont pas été modifiés. Ce nouveau plan remplace uniquement le reste de ta journée pour équilibrer tes apports.
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex space-x-3">
              <button 
                onClick={() => setShowPopup(false)} 
                className="flex-1 py-3 bg-zinc-800 text-zinc-100 font-bold rounded-xl hover:bg-zinc-700 transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={applyPlan} 
                className="flex-1 py-3 bg-emerald-600 text-zinc-950 font-bold rounded-xl hover:bg-emerald-500 transition-colors"
              >
                Valider et appliquer
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

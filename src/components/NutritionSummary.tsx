import React, { useState } from 'react';
import { User, MealPlanConfig, Food, PrepMyMeal, Supplement } from '../types';
import { Activity, Beaker, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Droplets, BatteryCharging, Zap } from 'lucide-react';
import { calculateMealPlanMacros } from '../lib/calculations';
import { genericFoodsDB } from '../data/genericFoodsDB';

interface Props {
  isCoach?: boolean;
  user: User;
  currentPlan: MealPlanConfig;
  foods: Food[];
  prepMyMeals: PrepMyMeal[];
  supplements: Supplement[];
}

export const NutritionSummary: React.FC<Props> = ({ user, currentPlan, foods, prepMyMeals, supplements, isCoach }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  
  const toggleExpand = (key: string) => setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  const settings = user.settings;
  if (!settings) return null;

  // Macros Calculation
  const { kcal, protein, carbs, fat } = calculateMealPlanMacros(
    currentPlan,
    foods,
    prepMyMeals,
    supplements,
    settings.allowedFoodIds,
    settings.allowedSupplementIds
  );
  
  // Fibers Calculation (approx from foods)
  let fiber = 0;
  if (currentPlan.isCustom && currentPlan.customMeals) {
    currentPlan.customMeals.forEach(meal => {
      meal.items.forEach(item => {
        const food = foods.find(f => f.id === item.foodId) || genericFoodsDB.find(f => f.id === item.foodId);
        if (food && food.fiber) {
          fiber += food.fiber * (food.unit === 'portion' ? item.quantity : item.quantity / 100);
        }
      });
    });
  } else {
    const addFiber = (fId: string, quantity: number, isMlOrG: boolean) => {
      const food = foods.find(f => f.id === fId);
      if (food && food.fiber) fiber += food.fiber * (isMlOrG ? quantity / 100 : quantity);
    };
    addFiber('f_avoine', currentPlan.avoineG, true);
    addFiber('f_fruits_rouges', currentPlan.fruitsRougesG, true);
    addFiber('f_banane', currentPlan.bananeG, true);
    addFiber('f_pain_seigle', currentPlan.painSeigleG, true);
    addFiber('f_beurre_cacahuetes', currentPlan.beurreCacahuetesG, true);
    addFiber('f_soupe', currentPlan.soupeMl, true);
  }

  // Targets
  const targetKcal = settings.baseKcal || 2000;
  const targetProt = settings.proteinTarget || 150;
  const targetCarbs = settings.carbsTarget || Math.round((targetKcal - (targetProt * 4) - ((settings.fatsTarget || 70) * 9)) / 4) || 200;
  const targetFat = settings.fatsTarget || Math.round((targetKcal * 0.3) / 9) || 70;
  const targetFiber = 30; // standard

  const getCoverage = (actual: number, target: number) => {
    if (target === 0) return 0;
    return Math.round((actual / target) * 100);
  };

  const getStatusColor = (coverage: number) => {
    if (coverage < 80) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    if (coverage <= 110) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    return 'text-red-500 bg-red-500/10 border-red-500/20';
  };

  const getBarColor = (coverage: number) => {
    if (coverage < 80) return 'bg-amber-500';
    if (coverage <= 110) return 'bg-emerald-500';
    return 'bg-red-500';
  };

  const activeSupplements = supplements.filter(s => settings.allowedSupplementIds?.includes(s.id));

  const renderGauge = (label: string, actual: number, target: number, unit: string, source: string, details?: React.ReactNode) => {
    const coverage = getCoverage(actual, target);
    const colorClass = getStatusColor(coverage);
    const barColor = getBarColor(coverage);
    const isExpanded = expanded[label];

    let message = isCoach ? "Couverture optimale." : "Votre objectif est parfaitement couvert par ce plan !";
    if (coverage < 80) message = isCoach ? "Sous-dosage, objectif non atteint." : "L'apport prévu est un peu juste par rapport à vos besoins.";
    if (coverage > 110) message = isCoach ? "Surdosage à vérifier." : "Cet apport est supérieur à votre objectif, voyez avec votre coach si besoin.";

    return (
      <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden mb-3">
        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h4 className="font-bold text-zinc-100">{label}</h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                {Math.round(actual)}{unit} prévus sur {target}{unit}
              </p>
            </div>
            <div className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${colorClass}`}>
              {coverage}%
            </div>
          </div>
          
          <div className="h-2.5 w-full bg-zinc-950 rounded-full overflow-hidden mt-3 mb-2 border border-zinc-800/50">
            <div 
              className={`h-full ${barColor} transition-all duration-1000 ease-out`}
              style={{ width: `${Math.min(coverage, 100)}%` }}
            />
          </div>
          
          <div className="flex justify-between items-center text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              Source : {source}
            </span>
            <button 
              onClick={() => toggleExpand(label)}
              className="hover:text-zinc-300 transition-colors flex items-center gap-1"
            >
              Voir le détail {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="px-4 pb-4 pt-2 bg-zinc-950/50 border-t border-zinc-800/50 text-sm">
            <p className="text-zinc-400 mb-3 text-xs">{message}</p>
            {details ? details : (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Apports alimentaires</span>
                  <span className="font-medium text-zinc-300">{Math.round(actual)}{unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Apports compléments</span>
                  <span className="font-medium text-zinc-300">0{unit}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderSupplementGauge = (sup: Supplement) => {
    let actualDose = sup.dose;
    let actualAmount = 1;
    let unit = "dose";
    let target = 1;
    let actual = 1;
    
    const isOmega3 = sup.name.toLowerCase().includes('omega') || sup.name.toLowerCase().includes('oméga');
    if (isOmega3) {
      if (currentPlan.omega3Dose > 0) {
        actualAmount = currentPlan.omega3Dose;
        target = 1; // Assuming 1 dose is the target
        unit = " dose(s)";
      }
    }

    return renderGauge(
      sup.name, 
      actualAmount, 
      target, 
      unit, 
      'Compléments',
      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-zinc-500">Apports alimentaires</span>
          <span className="font-medium text-zinc-300">-</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">Apports compléments</span>
          <span className="font-medium text-zinc-300">{actualAmount} {unit} ({sup.dose})</span>
        </div>
      </div>
    );
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-blue-500/10 rounded-lg">
          <Activity className="w-5 h-5 text-blue-500" />
        </div>
        <h3 className="text-lg font-bold text-zinc-100">Couverture Nutritionnelle</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Macros */}
        <div>
          <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4" /> Macros & Énergie
          </h4>
          {renderGauge('Calories', kcal, targetKcal, ' kcal', 'Alimentation + Compléments')}
          {renderGauge('Protéines', protein, targetProt, ' g', 'Alimentation + Compléments')}
          {renderGauge('Glucides', carbs, targetCarbs, ' g', 'Alimentation + Compléments')}
          {renderGauge('Lipides', fat, targetFat, ' g', 'Alimentation + Compléments')}
          {renderGauge('Fibres', fiber, targetFiber, ' g', 'Alimentation')}
        </div>

        {/* Micronutrients / Supplements */}
        <div className="space-y-6">
          {activeSupplements.length === 0 ? (
            <div>
              <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Beaker className="w-4 h-4" /> Micronutriments & Compléments
              </h4>
              <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl text-center text-zinc-500 text-sm">
                Aucun complément actif dans le protocole.
              </div>
            </div>
          ) : (
            <>
              {/* Vitamines */}
              {activeSupplements.some(s => s.name.toLowerCase().includes('vitamin') || s.name.toLowerCase().includes('vitamine')) && (
                <div>
                  <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Droplets className="w-4 h-4" /> Vitamines
                  </h4>
                  <div className="space-y-3">
                    {activeSupplements.filter(s => s.name.toLowerCase().includes('vitamin') || s.name.toLowerCase().includes('vitamine')).map(sup => renderSupplementGauge(sup))}
                  </div>
                </div>
              )}

              {/* Minéraux */}
              {activeSupplements.some(s => ['magnésium', 'magnesium', 'fer', 'zinc', 'calcium', 'potassium', 'sodium', 'sélénium', 'iode', 'phosphore'].some(m => s.name.toLowerCase().includes(m))) && (
                <div>
                  <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <BatteryCharging className="w-4 h-4" /> Minéraux
                  </h4>
                  <div className="space-y-3">
                    {activeSupplements.filter(s => ['magnésium', 'magnesium', 'fer', 'zinc', 'calcium', 'potassium', 'sodium', 'sélénium', 'iode', 'phosphore'].some(m => s.name.toLowerCase().includes(m))).map(sup => renderSupplementGauge(sup))}
                  </div>
                </div>
              )}

              {/* Autres Compléments */}
              {activeSupplements.some(s => !s.name.toLowerCase().includes('vitamin') && !s.name.toLowerCase().includes('vitamine') && !['magnésium', 'magnesium', 'fer', 'zinc', 'calcium', 'potassium', 'sodium', 'sélénium', 'iode', 'phosphore'].some(m => s.name.toLowerCase().includes(m))) && (
                <div>
                  <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Beaker className="w-4 h-4" /> Autres Compléments
                  </h4>
                  <div className="space-y-3">
                    {activeSupplements.filter(s => !s.name.toLowerCase().includes('vitamin') && !s.name.toLowerCase().includes('vitamine') && !['magnésium', 'magnesium', 'fer', 'zinc', 'calcium', 'potassium', 'sodium', 'sélénium', 'iode', 'phosphore'].some(m => s.name.toLowerCase().includes(m))).map(sup => renderSupplementGauge(sup))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

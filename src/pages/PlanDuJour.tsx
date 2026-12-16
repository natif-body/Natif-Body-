import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../store/AppContext';
import {
  calculateMealPlanMacros,
  autoBalancePlan,
  rebalanceMealPlanAroundPin,
  analyzePlanFeasibility,
  PlanCorrectionSuggestion,
  PlanBlockerOption
} from '../lib/calculations';
import { formatNumber } from '../lib/utils';
import { Dumbbell, Moon, CheckCircle2, AlertCircle, AlertTriangle, Lock, Unlock, MessageSquare, FileDown, ChevronDown, ChevronUp, Settings2, Sun, Utensils, Sparkles, Plus, Clock } from 'lucide-react';
import { exportPlanToPDF } from '../utils/pdfExport';
import { getVisualMeasure } from '../lib/measurements';
import { User } from '../types';
import { genericFoodsDB } from '../data/genericFoodsDB';
export const PlanDuJour: React.FC<{ clientOverride?: User }> = ({ clientOverride }) => {
  const { settings: globalSettings, mealPlans, prepMyMeals, foods, supplements, updateMealPlan, updateUser, currentUser, addChangeRequest } = useAppContext();
  const targetUser = clientOverride || currentUser;
  const isAdminOrCoach = currentUser.role === 'admin' || currentUser.role === 'coach';
  
  const settings = targetUser.settings || globalSettings;
  const userPmmIds = settings.allowedPmmIds || [];
  const hasSelectedPmms = Array.isArray(userPmmIds) && userPmmIds.length > 0;

  const [dayType, setDayType] = useState<'Training' | 'Repos'>('Training');
  const [selectedPmmId, setSelectedPmmId] = useState<string>(() => {
    if (hasSelectedPmms) {
      return userPmmIds[0];
    }
    return 'sans_pmm';
  });
  const [pmmDistribution, setPmmDistribution] = useState<'midi_soir' | 'midi_only' | 'soir_only'>(() => {
    return settings.pmmDistribution || 'midi_soir';
  });
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [updateFeedback, setUpdateFeedback] = useState<string>('');

  // Keep selectedPmmId in sync when user updates allowedPmmIds in Nutrition
  React.useEffect(() => {
    if (!hasSelectedPmms) {
      if (selectedPmmId !== 'sans_pmm') {
        setSelectedPmmId('sans_pmm');
      }
    } else {
      if (selectedPmmId === 'sans_pmm' || !userPmmIds.includes(selectedPmmId)) {
        setSelectedPmmId(userPmmIds[0]);
      }
    }
  }, [hasSelectedPmms, userPmmIds, selectedPmmId]);

  // Keep pmmDistribution in sync with user settings
  React.useEffect(() => {
    if (settings.pmmDistribution && settings.pmmDistribution !== pmmDistribution) {
      setPmmDistribution(settings.pmmDistribution);
    }
  }, [settings.pmmDistribution]);

  const isFieldLockedForClient = (field: keyof NonNullable<typeof settings.granularPermissions> | string): boolean => {
    if (settings.permissionMode === 'locked') return true;
    if (settings.permissionMode === 'autonomous') return false;
    if (settings.granularPermissions && field in settings.granularPermissions) {
      return Boolean((settings.granularPermissions as any)[field]);
    }
    if (field === 'baseKcal') return Boolean(settings.granularPermissions?.baseKcal || settings.locks?.nutritionalTargets);
    if (field === 'proteinTarget') return Boolean(settings.granularPermissions?.proteinTarget || settings.locks?.nutritionalTargets);
    if (field === 'carbsTarget' || field === 'fatsTarget') return Boolean(settings.locks?.nutritionalTargets);
    if (field === 'wheyG' || field === 'avoineG') return Boolean(settings.granularPermissions?.meal_matin);
    if (field === 'bananeG' || field === 'painSeigleG') return Boolean(settings.granularPermissions?.meal_midi);
    if (field === 'skyrG' || field === 'soupeMl') return Boolean(settings.granularPermissions?.meal_soir);
    return Boolean(settings.lockedFields?.includes(field as string));
  };

  // Padlocks restrict client self-editability ONLY — admin & coach always keep full editing access
  const isLocked = (field: keyof NonNullable<typeof settings.granularPermissions> | string) => {
    if (isAdminOrCoach || currentUser.role === 'autonomous') return false;
    return isFieldLockedForClient(field);
  };

  const toggleClientLock = (field: 'baseKcal' | 'proteinTarget' | 'pmm_soir' | 'nutritionalTargets') => {
    if (!isAdminOrCoach) return;
    if (field === 'nutritionalTargets') {
      const nextVal = !(settings.locks?.nutritionalTargets);
      updateUser(targetUser.id, {
        settings: {
          ...settings,
          locks: { ...(settings.locks || {}), nutritionalTargets: nextVal },
          granularPermissions: {
            ...(settings.granularPermissions || {
              baseKcal: true, proteinTarget: true, carbsTarget: true, fatTarget: true,
              meal_matin: false, meal_midi: false, meal_soir: false, pmm_soir: true, supplements: false, freeMeals: false
            }),
            baseKcal: nextVal,
            proteinTarget: nextVal,
            carbsTarget: nextVal,
            fatTarget: nextVal,
          }
        }
      });
      return;
    }
    const currentVal = isFieldLockedForClient(field);
    const nextGranular = {
      ...(settings.granularPermissions || {
        baseKcal: true, proteinTarget: true, carbsTarget: true, fatTarget: true,
        meal_matin: false, meal_midi: false, meal_soir: false, pmm_soir: true, supplements: false, freeMeals: false
      }),
      [field]: !currentVal
    };
    const nextLockedFields = !currentVal
      ? Array.from(new Set([...(settings.lockedFields || []), field]))
      : (settings.lockedFields || []).filter(f => f !== field);

    updateUser(targetUser.id, {
      settings: {
        ...settings,
        granularPermissions: nextGranular,
        lockedFields: nextLockedFields,
      }
    });
  };

  const settingsSignature = useMemo(() => JSON.stringify({
    _syncVersion: 5,
    dayType,
    selectedPmmId: hasSelectedPmms ? selectedPmmId : 'sans_pmm',
    pmmDistribution,
    baseKcal: settings.baseKcal,
    proteinTarget: settings.proteinTarget,
    carbsTarget: settings.carbsTarget,
    fatsTarget: settings.fatsTarget,
    objective: settings.objective || '',
    dietIntensity: settings.dietIntensity || '',
    dietaryRestriction: settings.dietaryRestriction || '',
    dietaryExclusions: settings.dietaryExclusions || [],
    dislikedFoods: settings.dislikedFoods || '',
    allowedFoodIds: settings.allowedFoodIds || [],
    allowedPmmIds: settings.allowedPmmIds || [],
    allowedSupplementIds: settings.allowedSupplementIds || [],
    pmmSavorySides: settings.pmmSavorySides,
    dessertPreference: settings.dessertPreference,
    dessertTypes: settings.dessertTypes || [],
    dessertMeals: settings.dessertMeals || [],
    breakfastPreference: settings.breakfastPreference,
    snacksCount: settings.snacksCount,
    snackCount: settings.snackCount,
    mealsCount: settings.mealsCount,
    mealTextures: settings.mealTextures || [],
    cookingMeals: settings.cookingMeals || []
  }), [
    dayType, selectedPmmId, hasSelectedPmms, pmmDistribution,
    settings.baseKcal, settings.proteinTarget, settings.carbsTarget, settings.fatsTarget,
    settings.objective, settings.dietIntensity, settings.dietaryRestriction, settings.dietaryExclusions, settings.dislikedFoods,
    settings.allowedFoodIds, settings.allowedPmmIds, settings.allowedSupplementIds,
    settings.pmmSavorySides, settings.dessertPreference, settings.dessertTypes, settings.dessertMeals,
    settings.breakfastPreference, settings.snacksCount, settings.snackCount,
    settings.mealsCount, settings.mealTextures, settings.cookingMeals
  ]);

  const [currentPlan, setCurrentPlan] = useState<any>(() => {
    const effectivePmmId = hasSelectedPmms ? (userPmmIds[0] || 'sans_pmm') : 'sans_pmm';
    const planId = `mp_${targetUser.id}_${dayType}_${effectivePmmId}`;
    const existing = mealPlans.find(p => p.id === planId);
    if (existing && existing.isCustom && (existing as any)._syncSignature === settingsSignature) {
      return existing;
    }
    const basePlan = {
      id: planId,
      clientId: targetUser.id,
      dayType,
      prepMyMealId: effectivePmmId,
      pmmDistribution: settings.pmmDistribution || 'midi_soir',
      wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0,
      painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0,
      huileOliveG: 0, omega3Dose: 1
    };
    const balanced: any = autoBalancePlan(
      basePlan as any,
      settings.baseKcal,
      settings.proteinTarget,
      settings.carbsTarget || 0,
      settings.fatsTarget || 0,
      settings.allowedFoodIds || foods.map(f => f.id),
      foods,
      prepMyMeals,
      { ...settings, pmmDistribution: settings.pmmDistribution || 'midi_soir' }
    );
    balanced._syncSignature = settingsSignature;
    return balanced;
  });

  const generateAndSetPlan = (
    pmmIdToUse: string, 
    distributionToUse?: 'midi_soir' | 'midi_only' | 'soir_only',
    forceRecompute: boolean = true,
    overrideSettings?: any
  ) => {
    const effSettings = overrideSettings || settings;
    const effPmmIds: string[] = effSettings.allowedPmmIds || [];
    const effHasPmms = Array.isArray(effPmmIds) && effPmmIds.length > 0;
    const effectivePmmId = effHasPmms ? pmmIdToUse : 'sans_pmm';
    const effectiveDist = distributionToUse || effSettings.pmmDistribution || pmmDistribution;
    const planId = `mp_${targetUser.id}_${dayType}_${effectivePmmId}`;

    if (!forceRecompute && !overrideSettings) {
      const existing = mealPlans.find(p => p.id === planId);
      if (existing && existing.isCustom && (existing as any)._syncSignature === settingsSignature) {
        setCurrentPlan(existing);
        return existing;
      }
    }

    const basePlan = {
      id: planId,
      clientId: targetUser.id,
      dayType,
      prepMyMealId: effectivePmmId,
      pmmDistribution: effectiveDist,
      wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0,
      painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0,
      huileOliveG: 0, omega3Dose: 1
    };
    
    const balanced: any = autoBalancePlan(
      basePlan as any,
      effSettings.baseKcal,
      effSettings.proteinTarget,
      effSettings.carbsTarget || 0,
      effSettings.fatsTarget || 0,
      effSettings.allowedFoodIds || foods.map(f => f.id),
      foods,
      prepMyMeals,
      { ...effSettings, pmmDistribution: effectiveDist }
    );
    
    balanced.id = planId;
    balanced.clientId = targetUser.id;
    balanced.prepMyMealId = effectivePmmId;
    balanced.pmmDistribution = effectiveDist;
    if (!overrideSettings) {
      balanced._syncSignature = settingsSignature;
    }
    
    setCurrentPlan(balanced);
    updateMealPlan(planId, balanced);

    const chosenPmmObj = effHasPmms ? prepMyMeals.find(p => p.id === effectivePmmId) : null;
    const distLabel = effectiveDist === 'midi_soir' 
      ? 'Midi & Soir (1 000g)' 
      : effectiveDist === 'midi_only' 
      ? 'Midi uniquement (500g)' 
      : 'Soir uniquement (500g)';
    const subtitle = chosenPmmObj ? `${chosenPmmObj.name} • ${distLabel}` : 'Aliments sélectionnés (sans PMM)';
    setUpdateFeedback(`Plan actualisé : ${effSettings.baseKcal || 2000} kcal • ${subtitle}`);
    setTimeout(() => setUpdateFeedback(''), 3500);

    return balanced;
  };

  const handlePmmDistributionChange = (newDist: 'midi_soir' | 'midi_only' | 'soir_only') => {
    setPmmDistribution(newDist);
    const nextSettings = {
      ...settings,
      pmmDistribution: newDist
    };
    updateUser(targetUser.id, {
      settings: nextSettings
    });
    generateAndSetPlan(selectedPmmId, newDist, true, nextSettings);
  };

  // Continuous live update: always re-evaluate and rebuild the meal plan reactively
  // whenever any relevant setting changes in Général & Profil, Générateur, or Paramètres!
  useEffect(() => {
    const effectivePmm = hasSelectedPmms ? selectedPmmId : 'sans_pmm';
    generateAndSetPlan(effectivePmm, pmmDistribution, false);
  }, [targetUser.id, settingsSignature]);

    const isFoodAllowed = (id: string) => !settings.allowedFoodIds || settings.allowedFoodIds.includes(id);

  const formatMacros = (kcal: number, p: number, c: number, f: number) => {
    const fmt = (v: number) => Number(v).toFixed(1).replace(/\.0$/, ""); 
    return `${Math.round(kcal)} kcal • ${fmt(p)}g P • ${fmt(c)}g G • ${fmt(f)}g L`;
  };

  const getFoodMacros = (id: string, qty: number) => {
    if (!isFoodAllowed(id)) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const food = foods.find(f => f.id === id) || genericFoodsDB.find(f => f.id === id);
    if (!food) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const factor = food.unit === 'portion' ? qty : qty / 100;
    return {
      kcal: food.kcal * factor,
      protein: food.protein * factor,
      carbs: food.carbs * factor,
      fat: food.fat * factor
    };
  };

  const getPmmMacros = (qty: number) => {
    if (selectedPmmId === 'sans_pmm') return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const pmm = prepMyMeals.find(p => p.id === selectedPmmId);
    if (!pmm) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const factor = qty / 1000;
    return {
      kcal: pmm.kcal * factor,
      protein: pmm.protein * factor,
      carbs: pmm.carbs * factor,
      fat: pmm.fat * factor
    };
  };

  const getSectionMacros = (section: 'matin' | 'midi' | 'soir') => {
    if (!currentPlan) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    let kcal = 0, p = 0, c = 0, f = 0;
    
    const add = (macros: {kcal: number, protein: number, carbs: number, fat: number}) => {
      kcal += macros.kcal; p += macros.protein; c += macros.carbs; f += macros.fat;
    };

    if (section === 'matin') {
      add(getFoodMacros('f_whey', currentPlan.wheyG || 0));
      add(getFoodMacros('f_avoine', currentPlan.avoineG || 0));
      add(getFoodMacros('f_fruits_rouges', currentPlan.fruitsRougesG || 0));
      add(getFoodMacros('f_bjorg', currentPlan.bjorgMl || 0));
    } else if (section === 'midi') {
      add(getPmmMacros(500));
      add(getFoodMacros('f_banane', currentPlan.bananeG || 0));
      add(getFoodMacros('f_pain_seigle', currentPlan.painSeigleG || 0));
      add(getFoodMacros('f_beurre_cacahuetes', currentPlan.beurreCacahuetesG || 0));
    } else if (section === 'soir') {
      add(getPmmMacros(500));
      add(getFoodMacros('f_skyr', currentPlan.skyrG || 0));
      add(getFoodMacros('f_soupe', currentPlan.soupeMl || 0));
      add(getFoodMacros('f_huile_olive', currentPlan.huileOliveG || 0));
    }
    
    return formatMacros(kcal, p, c, f);
  };

  
  const handlePmmChange = (newPmmId: string) => {
    setSelectedPmmId(newPmmId);
    generateAndSetPlan(newPmmId);
  };
  const targetKcal = settings.baseKcal || 2300;
  const targetProt = settings.proteinTarget;

  const currentMacros = useMemo(() => {
    if (!currentPlan) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    return calculateMealPlanMacros(
      currentPlan,
      foods,
      prepMyMeals,
      supplements,
      settings.allowedFoodIds,
      settings.allowedSupplementIds
    ) || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  }, [currentPlan, foods, prepMyMeals, supplements, settings.allowedFoodIds, settings.allowedSupplementIds]);

  const feasibility = useMemo(() => {
    return analyzePlanFeasibility(
      currentPlan,
      targetKcal,
      settings.proteinTarget,
      settings.carbsTarget || 0,
      settings.fatsTarget || 0,
      settings.allowedFoodIds || [],
      foods,
      prepMyMeals,
      supplements,
      { ...settings, pmmDistribution }
    );
  }, [currentPlan, targetKcal, settings, foods, prepMyMeals, supplements, pmmDistribution]);

  const activeBlocker = feasibility.blockers[0] || null;
  const [selectedBlockerOptionId, setSelectedBlockerOptionId] = useState<string>('');

  useEffect(() => {
    if (activeBlocker && activeBlocker.options.length > 0) {
      setSelectedBlockerOptionId(prev =>
        activeBlocker.options.some(o => o.id === prev) ? prev : activeBlocker.options[0].id
      );
    } else {
      setSelectedBlockerOptionId('');
    }
  }, [activeBlocker?.id, activeBlocker?.options?.length]);

  const applyBlockerOption = (option: PlanBlockerOption) => {
    if (option.actionType === 'add_food' && option.foodId) {
      const mergedFoods = Array.from(new Set([...(settings.allowedFoodIds || []), option.foodId]));
      const nextSettings = { ...settings, allowedFoodIds: mergedFoods };
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan(selectedPmmId, pmmDistribution, true, nextSettings);
      return;
    }
    if (option.actionType === 'switch_pmm_midi_only' || option.actionType === 'switch_pmm_soir_only') {
      const nextDist = option.actionType === 'switch_pmm_midi_only' ? 'midi_only' : 'soir_only';
      handlePmmDistributionChange(nextDist);
      return;
    }
    if (option.actionType === 'remove_pmm') {
      const nextSettings = { ...settings, allowedPmmIds: [] };
      setSelectedPmmId('sans_pmm');
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan('sans_pmm', pmmDistribution, true, nextSettings);
      return;
    }
    if (option.actionType === 'disable_pmm_sides') {
      const nextSettings = { ...settings, pmmSavorySides: 'non' as const };
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan(selectedPmmId, pmmDistribution, true, nextSettings);
      return;
    }
    if (option.actionType === 'disable_dessert') {
      const nextSettings = { ...settings, dessertPreference: 'non' as const };
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan(selectedPmmId, pmmDistribution, true, nextSettings);
      return;
    }
    if (option.actionType === 'enable_snack') {
      const nextSettings = { ...settings, snacksCount: 1, snackCount: 1 };
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan(selectedPmmId, pmmDistribution, true, nextSettings);
    }
  };

  const applyCorrectionSuggestion = (suggestion: PlanCorrectionSuggestion) => {
    if (suggestion.actionType === 'add_food' && suggestion.foodId) {
      const mergedFoods = Array.from(new Set([...(settings.allowedFoodIds || []), suggestion.foodId]));
      const nextSettings = { ...settings, allowedFoodIds: mergedFoods };
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan(selectedPmmId, pmmDistribution, true, nextSettings);
      return;
    }
    if (suggestion.actionType === 'add_recommended_foods' && suggestion.foodIdsToAdd && suggestion.foodIdsToAdd.length > 0) {
      const mergedFoods = Array.from(new Set([...(settings.allowedFoodIds || []), ...suggestion.foodIdsToAdd]));
      const nextSettings = { ...settings, allowedFoodIds: mergedFoods };
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan(selectedPmmId, pmmDistribution, true, nextSettings);
      return;
    }
    if (suggestion.actionType === 'switch_pmm_midi_only' || suggestion.actionType === 'switch_pmm_soir_only') {
      const nextDist = suggestion.actionType === 'switch_pmm_midi_only' ? 'midi_only' : 'soir_only';
      handlePmmDistributionChange(nextDist);
      return;
    }
    if (suggestion.actionType === 'remove_pmm') {
      const nextSettings = { ...settings, allowedPmmIds: [] };
      setSelectedPmmId('sans_pmm');
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan('sans_pmm', pmmDistribution, true, nextSettings);
      return;
    }
    if (suggestion.actionType === 'disable_pmm_sides') {
      const nextSettings = { ...settings, pmmSavorySides: 'non' as const };
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan(selectedPmmId, pmmDistribution, true, nextSettings);
      return;
    }
    if (suggestion.actionType === 'disable_dessert') {
      const nextSettings = { ...settings, dessertPreference: 'non' as const };
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan(selectedPmmId, pmmDistribution, true, nextSettings);
      return;
    }
    if (suggestion.actionType === 'enable_snack') {
      const nextSettings = { ...settings, snacksCount: 1, snackCount: 1 };
      updateUser(targetUser.id, { settings: nextSettings });
      generateAndSetPlan(selectedPmmId, pmmDistribution, true, nextSettings);
    }
  };

  const handleChange = (field: keyof typeof currentPlan, value: number) => {
    if (!currentPlan) return;
    updateMealPlan(currentPlan.id, { [field]: value });
  };

  const [openMeals, setOpenMeals] = useState<Record<number, boolean>>({
    0: true,
    1: true,
    2: true,
    3: true,
    4: true,
    5: true
  });
  const toggleMeal = (idx: number) => {
    setOpenMeals(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const displayedSupplements = useMemo(() => {
    if (settings.allowedSupplementIds && settings.allowedSupplementIds.length > 0) {
      return supplements.filter(s => settings.allowedSupplementIds?.includes(s.id));
    }
    return supplements.filter(s => s.active);
  }, [supplements, settings.allowedSupplementIds]);

  const availablePmmList = useMemo(() => {
    if (!hasSelectedPmms) return [];
    return prepMyMeals.filter(p => userPmmIds.includes(p.id));
  }, [hasSelectedPmms, userPmmIds, prepMyMeals]);

  const pmm = hasSelectedPmms ? prepMyMeals.find(p => p.id === selectedPmmId) : null;

  const isNutritionActive = (targetUser.hasNatifFood !== false && targetUser.hasNutriCoaching !== false) &&
    (Boolean(settings?.baseKcal && settings.baseKcal > 0) || isAdminOrCoach);

  const isClientViewingSelf = !isAdminOrCoach && targetUser.role === 'client';
  const isQuestionnairePendingSubmission =
    targetUser.nutritionQuestionnaireStatus === 'a_completer' ||
    targetUser.nutritionQuestionnaireStatus === 'en_cours';
  const isPlanWaitingCoachValidation =
    targetUser.nutritionQuestionnaireStatus === 'envoye' ||
    targetUser.nutritionQuestionnaireStatus === 'en_validation';

  if (isClientViewingSelf && isQuestionnairePendingSubmission) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-6 text-center space-y-6 bg-zinc-900/40 rounded-3xl border border-emerald-500/30">
        <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/30 rounded-3xl mx-auto flex items-center justify-center text-emerald-400 shadow-xl">
          <Sparkles className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Complétez votre questionnaire Natif Food</h2>
          <p className="text-zinc-400 text-sm max-w-md mx-auto">
            Votre espace Natif Food est activé. Remplissez votre questionnaire nutritionnel afin de paramétrer vos objectifs, préférences et repas sur-mesure.
          </p>
        </div>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('open_nutrition_wizard'))}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition-all shadow-lg shadow-emerald-500/20"
        >
          <Sparkles className="w-4 h-4" />
          <span>Remplir mon questionnaire Natif Food</span>
        </button>
      </div>
    );
  }

  if (isClientViewingSelf && isPlanWaitingCoachValidation) {
    return (
      <div className="max-w-2xl mx-auto py-14 px-6 text-center space-y-6 bg-zinc-900/50 rounded-3xl border-2 border-amber-500/40">
        <div className="w-20 h-20 bg-amber-500/15 border border-amber-500/30 rounded-3xl mx-auto flex items-center justify-center text-amber-400 shadow-xl">
          <Clock className="w-10 h-10 animate-pulse" />
        </div>
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-400 text-xs font-black uppercase tracking-wider">
            Validation coach en cours
          </span>
          <h2 className="text-2xl font-black text-white">Merci d'avoir validé votre questionnaire !</h2>
          <p className="text-zinc-300 text-sm max-w-lg mx-auto leading-relaxed">
            Votre coach va maintenant vérifier et valider votre plan alimentaire Natif Food. Vous recevrez une notification dès qu'il sera disponible.
          </p>
        </div>
        {settings?.baseKcal > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto pt-2">
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3">
              <span className="text-[10px] font-bold uppercase text-zinc-500 block">Calories</span>
              <span className="text-base font-black text-white">{settings.baseKcal} kcal</span>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3">
              <span className="text-[10px] font-bold uppercase text-zinc-500 block">Protéines</span>
              <span className="text-base font-black text-emerald-400">{settings.proteinTarget} g</span>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3">
              <span className="text-[10px] font-bold uppercase text-zinc-500 block">Glucides</span>
              <span className="text-base font-black text-sky-400">{settings.carbsTarget || 0} g</span>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3">
              <span className="text-[10px] font-bold uppercase text-zinc-500 block">Lipides</span>
              <span className="text-base font-black text-amber-400">{settings.fatsTarget || 0} g</span>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('open_nutrition_wizard'))}
            className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs border border-zinc-700 transition-colors"
          >
            Modifier mes réponses
          </button>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'onboarding_preparation' }))}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
          >
            Retour à mon accompagnement
          </button>
        </div>
      </div>
    );
  }

  if (isClientViewingSelf && !isNutritionActive) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-6 text-center space-y-6 bg-zinc-900/40 rounded-3xl border border-zinc-800">
        <div className="w-20 h-20 bg-zinc-950 border border-zinc-800 rounded-3xl mx-auto flex items-center justify-center text-zinc-500 shadow-xl">
          <Utensils className="w-10 h-10 text-zinc-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Aucun plan alimentaire disponible</h2>
          <p className="text-zinc-400 text-sm max-w-md mx-auto">
            Votre module Natif Food n'est pas actif ou a été réinitialisé par votre coach. Vous n'avez aucun plan alimentaire actif pour le moment.
          </p>
        </div>
        <div className="p-4 bg-zinc-950 border border-zinc-800/80 rounded-2xl max-w-md mx-auto text-xs text-zinc-400">
          Pour créer ou réactiver votre plan alimentaire sur-mesure, contactez votre coach ou complétez votre questionnaire nutrition.
        </div>
      </div>
    );
  }

  if (!currentPlan) {
    return (
      <div className="p-8 text-center text-zinc-400 bg-zinc-900 rounded-2xl border border-zinc-800">
        Génération du plan en cours...
      </div>
    );
  }

  return (
    <div id="plan-du-jour" className="space-y-6">
      {(() => {
        // Organisation des repas : la vue change selon la façon de cuisiner choisie dans le questionnaire Natif Food
        const prep = settings.mealPrepPreference || 'instant';
        const usesPmm = (settings.foodSources === 'mixed' || settings.foodSources === 'pmm') && hasSelectedPmms;
        const meals: any[] = currentPlan?.customMeals || [];
        const isMainMeal = (n: string) => /midi|d[ée]jeuner|soir|d[îi]ner/i.test(n || '') && !/petit/i.test(n || '');
        const cooked = meals.filter(m => isMainMeal(m.name) && Array.isArray(m.items) && m.items.length > 0);
        const foodName = (id: string) => foods.find(f => f.id === id)?.name || id;
        const fmt = (q: number) => q >= 1000 ? `${(q / 1000).toFixed(1).replace('.0', '')} kg` : `${Math.round(q)} g`;
        const pmmLine = usesPmm
          ? `${(settings.pmmDistribution || pmmDistribution) === 'midi_only' ? 'Le midi' : (settings.pmmDistribution || pmmDistribution) === 'soir_only' ? 'Le soir' : 'Midi et soir'} : ton plat Prep My Meal${settings.pmmSavorySides === 'oui' ? ', avec un accompagnement' : ', rien à cuisiner'}.`
          : '';
        if (cooked.length === 0 && !pmmLine) return null;

        let title = 'Au jour le jour';
        let intro = 'Ce que tu cuisines à chaque repas aujourd’hui :';
        let content: React.ReactNode = null;

        if (prep === 'plusieurs_jours') {
          const days = settings.batchDays || 4;
          const totals = new Map<string, number>();
          cooked.forEach(m => m.items.forEach((it: any) => totals.set(it.foodId, (totals.get(it.foodId) || 0) + (Number(it.quantity) || 0) * days)));
          title = `Ta session de préparation (${days} jours)`;
          intro = `En une fois, cuisine ces quantités puis répartis-les dans ${cooked.length * days} boîtes (${cooked.length} par jour). Base : ta journée ${dayType === 'Training' ? 'd’entraînement' : 'de repos'}.`;
          content = (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {Array.from(totals.entries()).sort((x, y) => y[1] - x[1]).map(([id, q]) => (
                <div key={id} className="flex justify-between gap-3 text-sm bg-zinc-950/60 rounded-lg px-3 py-1.5">
                  <span className="text-zinc-300 truncate">{foodName(id)}</span>
                  <span className="text-white font-bold whitespace-nowrap">{fmt(q)}</span>
                </div>
              ))}
            </div>
          );
        } else {
          const factor = prep === 'plusieurs_portions' ? 2 : 1;
          if (prep === 'plusieurs_portions') {
            title = 'En double, pour le repas suivant';
            intro = 'Cuisine ces quantités : mange une portion et garde l’autre en boîte pour le repas suivant (ex. ce soir → demain midi).';
          }
          content = (
            <div className="space-y-2">
              {cooked.map((m, i) => (
                <div key={i} className="bg-zinc-950/60 rounded-xl p-3">
                  <span className="text-xs font-black uppercase tracking-wider text-zinc-400 block mb-1">
                    {m.name}{factor === 2 ? ' — 2 portions' : ''}
                  </span>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {m.items.map((it: any) => (
                      <span key={it.foodId} className="text-zinc-300">{foodName(it.foodId)} <strong className="text-white">{fmt((Number(it.quantity) || 0) * factor)}</strong></span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          );
        }

        return (
          <div className="bg-zinc-900/70 border border-emerald-500/20 rounded-2xl p-4 space-y-3">
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-emerald-400 block">Ton organisation · {title}</span>
              {cooked.length > 0 && <p className="text-xs text-zinc-400 mt-1">{intro}</p>}
            </div>
            {pmmLine && <p className="text-sm text-zinc-200 flex gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />{pmmLine}</p>}
            {cooked.length > 0 && content}
          </div>
        );
      })()}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-2xl font-bold text-zinc-50">Plan du jour</h2>
          <button 
            onClick={() => handlePmmChange(selectedPmmId)}
            className="flex items-center px-3.5 py-2 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 rounded-xl text-sm font-bold transition-all shadow-sm hover:scale-[1.02]"
          >
            <Settings2 className="w-4 h-4 mr-1.5" />
            Mettre à jour
          </button>
          {updateFeedback && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-semibold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{updateFeedback}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => {
              if (currentPlan) {
                exportPlanToPDF(
                  targetUser.name,
                  dayType,
                  currentPlan,
                  currentMacros,
                  'Mon_Plan_Alimentaire'
                );
              }
            }}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium rounded-xl transition-colors flex items-center shadow-sm"
          >
            <FileDown className="w-4 h-4 mr-2" />
            Exporter PDF
          </button>
          
          <div className="flex items-center space-x-2 bg-zinc-900 p-1 rounded-xl shadow-sm border border-zinc-800">
            <button
              onClick={() => setDayType('Training')}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                dayType === 'Training' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <Dumbbell className="w-4 h-4 mr-2" />
              Training
            </button>
            <button
              onClick={() => setDayType('Repos')}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                dayType === 'Repos' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <Moon className="w-4 h-4 mr-2" />
              Repos
            </button>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-800 space-y-6">
        {hasSelectedPmms && availablePmmList.length > 0 && (
          <div className="p-5 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    Prep My Meal XL (1 000g • 2 Portions)
                  </span>
                  {isAdminOrCoach ? (
                    <button
                      type="button"
                      onClick={() => toggleClientLock('pmm_soir')}
                      title={isFieldLockedForClient('pmm_soir') ? "Verrouillé pour l'adhérent (cliquez pour déverrouiller)" : "Modifiable par l'adhérent (cliquez pour verrouiller)"}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                        isFieldLockedForClient('pmm_soir')
                          ? 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-amber-500/40 hover:text-amber-300'
                          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                      }`}
                    >
                      {isFieldLockedForClient('pmm_soir') ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      <span>{isFieldLockedForClient('pmm_soir') ? 'Verrouillé adhérent' : 'Libre adhérent'}</span>
                    </button>
                  ) : (
                    isLocked('pmm_soir') && (
                      <button
                        type="button"
                        onClick={() => setShowRequestModal(true)}
                        title="Verrouillé par votre coach — demander une modification"
                        className="inline-flex items-center gap-1 text-[10px] text-zinc-500 hover:text-emerald-400"
                      >
                        <Lock className="w-3.5 h-3.5" />
                      </button>
                    )
                  )}
                </div>
                <h3 className="text-base font-bold text-zinc-100 mt-1">
                  Intégration de la barquette Prep My Meal XL
                </h3>
                <p className="text-xs text-zinc-400">
                  Une barquette XL contient 2 portions de 500g. Souhaitez-vous la répartir sur le midi et le soir ou sur un seul repas ?
                </p>
              </div>

              {/* Sélecteur interactif Midi & Soir vs Midi seul vs Soir seul */}
              <div className="flex flex-wrap items-center gap-1.5 bg-zinc-900/90 p-1.5 rounded-xl border border-zinc-800/80">
                <button
                  type="button"
                  onClick={() => handlePmmDistributionChange('midi_soir')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    pmmDistribution === 'midi_soir'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Midi & Soir (Recommandé • 2x 500g)
                </button>
                <button
                  type="button"
                  onClick={() => handlePmmDistributionChange('midi_only')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    pmmDistribution === 'midi_only'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Midi uniquement (500g)
                </button>
                <button
                  type="button"
                  onClick={() => handlePmmDistributionChange('soir_only')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    pmmDistribution === 'soir_only'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Soir uniquement (500g)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-zinc-800/60">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Recette Prep My Meal XL
                </label>
                <select 
                  value={selectedPmmId}
                  disabled={isLocked('pmm_soir')}
                  onChange={(e) => handlePmmChange(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-50 text-sm rounded-xl focus:ring-emerald-500 focus:border-emerald-500 block p-2.5 font-medium disabled:opacity-50"
                >
                  {availablePmmList.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.kcal} kcal / 1000g)</option>
                  ))}
                </select>
              </div>

              <div className="bg-zinc-900/60 rounded-xl p-3 border border-zinc-800/70 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                    Répartition appliquée au plan
                  </span>
                  <span className="text-xs font-semibold text-zinc-200">
                    {pmmDistribution === 'midi_soir'
                      ? '1/2 barquette (500g) au Déjeuner + 1/2 barquette (500g) au Dîner'
                      : pmmDistribution === 'midi_only'
                      ? '1/2 barquette (500g) au Déjeuner • Dîner cuisiné libre'
                      : '1/2 barquette (500g) au Dîner • Déjeuner cuisiné libre'}
                  </span>
                </div>
                <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg shrink-0 ml-2">
                  {pmmDistribution === 'midi_soir' ? '1 000 g' : '500 g'}
                </span>
              </div>
            </div>
          </div>
        )}

        {(() => {
          const actualKcal = Math.round(currentMacros.kcal);
          const tgtKcal = Math.round(targetKcal);
          const kcalExact = actualKcal === tgtKcal;

          const actualProt = Math.round(currentMacros.protein);
          const tgtProt = Math.round(settings.proteinTarget || 0);
          const protExact = tgtProt <= 0 || actualProt === tgtProt;

          const actualCarbs = Math.round(currentMacros.carbs);
          const tgtCarbs = Math.round(settings.carbsTarget || 0);
          const carbsExact = tgtCarbs <= 0 || actualCarbs === tgtCarbs;

          const actualFat = Math.round(currentMacros.fat);
          const tgtFat = Math.round(settings.fatsTarget || 0);
          const fatExact = tgtFat <= 0 || actualFat === tgtFat;

          return (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none">
                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 relative overflow-hidden cursor-default">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-zinc-800/20 rounded-bl-full -mr-8 -mt-8"></div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-2 relative z-10">
                    Calories
                  </p>
                  <div className="flex items-baseline gap-1.5 flex-wrap relative z-10">
                    <span className={`text-2xl font-black tracking-tight ${Math.abs(actualKcal - tgtKcal) > 25 ? 'text-amber-400' : 'text-zinc-100'}`}>
                      {formatNumber(actualKcal)}
                    </span>
                    {kcalExact ? (
                      <span className="text-xs font-medium text-zinc-500">kcal</span>
                    ) : (
                      <span className="text-xs font-semibold text-zinc-400">/ {formatNumber(tgtKcal)} kcal</span>
                    )}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 border-b-2 border-b-emerald-500 relative overflow-hidden cursor-default">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-bl-full -mr-8 -mt-8"></div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-2 relative z-10">
                    Protéines
                  </p>
                  <div className="flex items-baseline gap-1.5 flex-wrap relative z-10">
                    <span className="text-2xl font-black tracking-tight text-zinc-100">
                      {formatNumber(actualProt)}
                    </span>
                    {protExact ? (
                      <span className="text-xs font-medium text-zinc-500">g</span>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-400/90">/ {formatNumber(tgtProt)} g</span>
                    )}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 border-b-2 border-b-blue-500 relative overflow-hidden cursor-default">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-bl-full -mr-8 -mt-8"></div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-2 relative z-10">
                    Glucides
                  </p>
                  <div className="flex items-baseline gap-1.5 flex-wrap relative z-10">
                    <span className="text-2xl font-black tracking-tight text-zinc-100">
                      {formatNumber(actualCarbs)}
                    </span>
                    {carbsExact ? (
                      <span className="text-xs font-medium text-zinc-500">g</span>
                    ) : (
                      <span className="text-xs font-semibold text-blue-400/90">/ {formatNumber(tgtCarbs)} g</span>
                    )}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 border-b-2 border-b-amber-500 relative overflow-hidden cursor-default">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-bl-full -mr-8 -mt-8"></div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-2 relative z-10">
                    Lipides
                  </p>
                  <div className="flex items-baseline gap-1.5 flex-wrap relative z-10">
                    <span className="text-2xl font-black tracking-tight text-zinc-100">
                      {formatNumber(actualFat)}
                    </span>
                    {fatExact ? (
                      <span className="text-xs font-medium text-zinc-500">g</span>
                    ) : (
                      <span className="text-xs font-semibold text-amber-400/90">/ {formatNumber(tgtFat)} g</span>
                    )}
                  </div>
                </div>
              </div>

              {!feasibility.isBalanced && (
                <div className="bg-amber-950/25 border border-amber-500/40 rounded-2xl p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0 mt-0.5">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-amber-200">
                        {activeBlocker ? activeBlocker.title : 'Ajustement requis pour finaliser l\'équilibrage'}
                      </h4>
                      <p className="text-xs text-zinc-300 mt-0.5">
                        {activeBlocker
                          ? activeBlocker.explanation
                          : feasibility.reasons[0] || `Sélectionnez une correction pour atteindre vos objectifs (${feasibility.targets.kcal} kcal • ${feasibility.targets.protein}g P • ${feasibility.targets.carbs}g G • ${feasibility.targets.fat}g L).`}
                      </p>
                    </div>
                  </div>

                  {activeBlocker && activeBlocker.options.length > 0 && (
                    <div className="bg-zinc-950/75 border border-amber-500/20 rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {activeBlocker.options.map(opt => {
                          const isSelected = selectedBlockerOptionId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelectedBlockerOptionId(opt.id)}
                              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all flex items-center gap-2 ${
                                isSelected
                                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200 shadow-sm'
                                  : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-zinc-500'
                              }`}
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                                  isSelected ? 'border-emerald-400 bg-emerald-500' : 'border-zinc-500'
                                }`}
                              >
                                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-zinc-950" />}
                              </span>
                              <span>{opt.label}</span>
                              {opt.meta && (
                                <span className="text-[10px] text-zinc-400 font-normal">({opt.meta})</span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          disabled={!selectedBlockerOptionId}
                          onClick={() => {
                            const chosen = activeBlocker.options.find(o => o.id === selectedBlockerOptionId) || activeBlocker.options[0];
                            if (chosen) applyBlockerOption(chosen);
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Valider l'ajustement
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          );
        })()}

        <div className="pt-6 border-t border-zinc-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-zinc-50">Structure du jour</h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                {feasibility.isBalanced
                  ? 'Cliquez sur un repas pour afficher ou ajuster ses grammages particuliers'
                  : 'Validez l\'ajustement recommandé ci-dessus pour générer automatiquement vos repas équilibrés'}
              </p>
            </div>
            {feasibility.isBalanced && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpenMeals({ 0: true, 1: true, 2: true, 3: true, 4: true })}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 transition-colors"
                >
                  Tout déplier
                </button>
                <button
                  type="button"
                  onClick={() => setOpenMeals({})}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-800 text-zinc-400 transition-colors"
                >
                  Tout replier
                </button>
              </div>
            )}
          </div>
          
          {!feasibility.isBalanced ? (
            <div className="p-8 rounded-2xl bg-zinc-950/90 border border-amber-500/30 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-zinc-100">
                {activeBlocker ? activeBlocker.title : 'Ajustement en attente de validation'}
              </h4>
              <p className="text-xs text-zinc-400 max-w-lg mx-auto">
                Sélectionnez un aliment complémentaire dans l'encart ci-dessus puis cliquez sur « Valider l'ajustement » pour obtenir un plan équilibré à {feasibility.targets.kcal} kcal, {feasibility.targets.protein} g P, {feasibility.targets.carbs} g G, {feasibility.targets.fat} g L.
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {currentPlan.isCustom && currentPlan.customMeals ? (
              currentPlan.customMeals.map((meal: any, idx: number) => {
                const isOpen = openMeals[idx] ?? true;
                let mkcal = 0, mp = 0, mc = 0, mf = 0;
                if (meal.items && Array.isArray(meal.items)) {
                  meal.items.forEach((item: any) => {
                    const fd = foods.find((f: any) => f.id === item.foodId) || genericFoodsDB.find((f: any) => f.id === item.foodId);
                    if (fd) {
                      const factor = fd.unit === 'portion' ? (item.quantity || 0) : (item.quantity || 0) / 100;
                      mkcal += (fd.kcal || 0) * factor;
                      mp += (fd.protein || 0) * factor;
                      mc += (fd.carbs || 0) * factor;
                      mf += (fd.fat || 0) * factor;
                    }
                  });
                }
                if (meal.pmms && Array.isArray(meal.pmms)) {
                  meal.pmms.forEach((pmmi: any) => {
                    const pmmd = prepMyMeals.find((p: any) => p.id === pmmi.id) || pmm;
                    if (pmmd) {
                      const factor = (pmmi.quantity || 500) / 1000;
                      mkcal += (pmmd.kcal || 0) * factor;
                      mp += (pmmd.protein || 0) * factor;
                      mc += (pmmd.carbs || 0) * factor;
                      mf += (pmmd.fat || 0) * factor;
                    }
                  });
                }

                return (
                  <div key={idx} className="bg-zinc-950/90 rounded-2xl border border-zinc-800/80 overflow-hidden shadow-sm hover:border-zinc-700/80 transition-all flex flex-col">
                    <button 
                      type="button"
                      onClick={() => toggleMeal(idx)}
                      className="w-full p-4 md:p-5 bg-zinc-900/60 hover:bg-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors text-left border-b border-zinc-800/60 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-2.5 h-6 bg-emerald-500 rounded-full shrink-0"></div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">
                            Repas 0{idx + 1}
                          </span>
                          <h4 className="font-bold text-base md:text-lg text-zinc-100 break-words">{meal.name}</h4>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
                        <span className="text-xs font-semibold text-zinc-300 bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-full shadow-sm whitespace-nowrap">
                          {formatMacros(mkcal, mp, mc, mf)}
                        </span>
                        <div className="p-1 rounded-lg bg-zinc-800/60 text-zinc-400">
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="p-4 md:p-5 space-y-3">
                        {hasSelectedPmms && meal.pmms && Array.isArray(meal.pmms) && meal.pmms.map((pmmItem: any, i: number) => {
                          const pmmData = prepMyMeals.find(p => p.id === pmmItem.id) || pmm;
                          const qty = pmmItem.quantity || 500;
                          const factor = qty / 1000;
                          const pmmKcal = pmmData ? Math.round(pmmData.kcal * factor) : 0;
                          const pmmProt = pmmData ? Math.round(pmmData.protein * factor * 10) / 10 : 0;
                          const pmmCarbs = pmmData ? Math.round(pmmData.carbs * factor * 10) / 10 : 0;
                          const pmmFat = pmmData ? Math.round(pmmData.fat * factor * 10) / 10 : 0;

                          return (
                            <div key={`pmm-${i}`} className="p-4 bg-zinc-900/90 rounded-xl border border-emerald-500/30 flex items-center justify-between shadow-sm">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/25">
                                    Prep My Meal XL
                                  </span>
                                  <span className="text-xs text-zinc-400 font-medium">
                                    {qty >= 900 ? '1 barquette XL (1 kg)' : '1/2 barquette (500 g)'}
                                  </span>
                                </div>
                                <p className="text-sm font-bold text-zinc-100">{pmmData ? pmmData.name : 'Prep My Meal'}</p>
                                <span className="text-xs text-zinc-400 font-medium block">
                                  {pmmKcal} kcal • {pmmProt}g P • {pmmCarbs}g G • {pmmFat}g L
                                </span>
                              </div>
                              <div className="text-right pl-3">
                                <span className="text-xl font-black text-emerald-400 block tracking-tight">{qty} g</span>
                                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Portion fixe</span>
                              </div>
                            </div>
                          );
                        })}

                        {meal.items && Array.isArray(meal.items) && meal.items.map((item: any, i: number) => {
                          const foodData = foods.find(f => f.id === item.foodId) || genericFoodsDB.find(f => f.id === item.foodId);
                          if (!foodData) return null;
                          return (
                            <InputRow 
                              key={`item-${i}`}
                              label={foodData.name}
                              foodFamily={foodData.family}
                              value={item.quantity} 
                              unit={foodData.unit === 'portion' ? 'portion(s)' : foodData.unit.replace('100', '')}
                              step={foodData.unit === 'portion' ? 0.5 : 5}
                              onChange={(v) => {
                                const newMeals = currentPlan.customMeals.map((m: any, mIdx: number) => ({
                                  ...m,
                                  items: (m.items || []).map((it: any, iIdx: number) =>
                                    mIdx === idx && iIdx === i ? { ...it, quantity: v } : { ...it }
                                  ),
                                  pmms: (m.pmms || []).map((p: any) => ({ ...p }))
                                }));
                                const rebalanced: any = rebalanceMealPlanAroundPin(
                                  { ...currentPlan, customMeals: newMeals },
                                  idx,
                                  i,
                                  settings.baseKcal,
                                  settings.proteinTarget,
                                  settings.carbsTarget || 0,
                                  settings.fatsTarget || 0,
                                  settings.allowedFoodIds || foods.map(f => f.id),
                                  foods,
                                  prepMyMeals,
                                  settings.allowedSupplementIds
                                );
                                rebalanced._syncSignature = settingsSignature;
                                setCurrentPlan(rebalanced);
                                updateMealPlan(currentPlan.id, rebalanced);
                              }}
                              macros={getFoodMacros(item.foodId, item.quantity)}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <>
                {/* Matin */}
                <div className="space-y-4 bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800/50">
                  <h4 className="font-bold text-lg text-zinc-100 flex items-center justify-between border-b border-zinc-800/50 pb-2">
                    <span className="flex items-center gap-3">
                      <div className="w-2.5 h-6 bg-emerald-500 rounded-full"></div>
                      Matin (Shaker)
                    </span>
                    <span className="text-xs font-medium text-zinc-400 bg-zinc-950 border border-zinc-800 px-3 py-1 rounded-full">{getSectionMacros('matin')}</span>
                  </h4>
                  <div className="space-y-3">
                    {isFoodAllowed('f_bjorg') && <InputRow label="Bjorg amande bio" value={currentPlan.bjorgMl} unit="ml" onChange={v => handleChange('bjorgMl', v)} macros={getFoodMacros('f_bjorg', currentPlan.bjorgMl || 0)} />}
                    {isFoodAllowed('f_banane') && <InputRow label="Banane" value={currentPlan.bananeG} unit="g" onChange={v => handleChange('bananeG', v)} macros={getFoodMacros('f_banane', currentPlan.bananeG || 0)} />}
                    {isFoodAllowed('f_avoine') && <InputRow label="Flocons d'avoine" value={currentPlan.avoineG} unit="g" onChange={v => handleChange('avoineG', v)} macros={getFoodMacros('f_avoine', currentPlan.avoineG || 0)} />}
                  </div>
                </div>

                {/* Midi */}
                <div className="space-y-4 bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800/50">
                  <h4 className="font-bold text-lg text-zinc-100 flex items-center justify-between border-b border-zinc-800/50 pb-2">
                    <span className="flex items-center gap-3">
                      <div className="w-2.5 h-6 bg-emerald-500 rounded-full"></div>
                      Midi (Prep My Meal XL)
                    </span>
                    <span className="text-xs font-medium text-zinc-400 bg-zinc-950 border border-zinc-800 px-3 py-1 rounded-full">{getSectionMacros('midi')}</span>
                  </h4>
                  <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">Prep My Meal XL</span>
                      <span className="text-sm font-medium text-zinc-200">{pmm ? pmm.name : 'Saumon & pâtes protéinées'}</span>
                    </div>
                    <span className="text-lg font-black text-emerald-400">500 g</span>
                  </div>
                </div>
              </>
            )}
          </div>
          )}

          {/* Compléments Alimentaires (Strictly filtered by settings.allowedSupplementIds) */}
          {displayedSupplements.length > 0 && (
            <div className="bg-zinc-950/90 rounded-2xl border border-zinc-800/80 overflow-hidden shadow-sm hover:border-zinc-700/80 transition-all mt-8">
              <div className="p-5 bg-zinc-900/60 flex items-center justify-between border-b border-zinc-800/60">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-6 bg-purple-500 rounded-full"></div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Compléments</span>
                    <h4 className="font-bold text-base md:text-lg text-zinc-100 flex items-center gap-2">
                      Compléments Alimentaires
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                        {displayedSupplements.length} sélectionnés
                      </span>
                    </h4>
                  </div>
                </div>
                <span className="text-xs font-medium text-zinc-400 bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-full">
                  Nutrition & Générateur
                </span>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {displayedSupplements.map(sup => (
                  <div key={sup.id} className="p-4 bg-zinc-900/80 rounded-xl border border-zinc-800/80 flex items-center justify-between hover:border-purple-500/30 transition-all">
                    <div className="space-y-1">
                      <span className="text-sm font-bold text-zinc-100 block">{sup.name}</span>
                      {(sup.kcal > 0 || sup.fat !== undefined || sup.protein !== undefined) ? (
                        <span className="text-xs text-zinc-400">
                          {sup.kcal} kcal
                          {(sup.protein !== undefined || sup.carbs !== undefined || sup.fat !== undefined) && 
                            ` • ${sup.protein || 0}g P • ${sup.carbs || 0}g G • ${sup.fat || 0}g L`}
                        </span>
                      ) : (
                        <span className="text-[11px] text-zinc-500">Sans apport calorique significatif</span>
                      )}
                    </div>
                    <div className="text-right pl-3">
                      <span className="text-sm font-black text-purple-400 px-3 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 inline-block whitespace-nowrap">
                        {sup.dose}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-zinc-900 rounded-2xl p-6 w-full max-w-md border border-zinc-800">
            <h3 className="text-lg font-bold text-zinc-50 mb-2 flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              Demander une modification
            </h3>
            <p className="text-sm text-zinc-400 mb-4">
              Ce paramètre est géré par votre coach. Expliquez l'ajustement souhaité :
            </p>
            <textarea 
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-200 focus:ring-emerald-500 focus:border-emerald-500 mb-4 text-sm outline-none"
              rows={4}
              placeholder="Ex: J'aimerais ajuster mon objectif calorique ou remplacer un aliment..."
            />
            <div className="flex justify-end space-x-3">
              <button 
                type="button"
                onClick={() => { setShowRequestModal(false); setRequestMessage(''); }}
                className="px-4 py-2 text-sm font-medium text-zinc-400 hover:text-zinc-50 transition-colors"
              >
                Annuler
              </button>
              <button 
                type="button"
                onClick={() => {
                  if (requestMessage.trim()) {
                    addChangeRequest({
                      id: `cr_${Date.now()}`,
                      clientId: targetUser.id,
                      clientName: targetUser.name,
                      date: new Date().toISOString().split('T')[0],
                      field: 'Plan alimentaire',
                      requestMessage: requestMessage.trim(),
                      status: 'pending'
                    });
                    setUpdateFeedback('Demande envoyée au coach !');
                    setTimeout(() => setUpdateFeedback(''), 3000);
                  }
                  setShowRequestModal(false);
                  setRequestMessage('');
                }}
                className="px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors flex items-center"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Envoyer au coach
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InputRow: React.FC<{ label: string, foodFamily?: string, value: number, unit: string, step?: number, onChange: (v: number) => void, locked?: boolean, onRequestChange?: () => void, macros?: {kcal: number, protein: number, carbs: number, fat: number} }> = ({ label, foodFamily, value, unit, step = 1, onChange, locked, onRequestChange, macros }) => {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState<string>(String(value ?? 0));

  useEffect(() => {
    if (!isFocused) {
      setDraft(String(value ?? 0));
    }
  }, [value, isFocused]);

  const visualMeasure = getVisualMeasure(label, value, unit, foodFamily);
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border gap-3 ${locked ? 'bg-zinc-950/50 border-zinc-800' : 'bg-zinc-900 border-zinc-800 focus-within:ring-1 focus-within:ring-emerald-500/60'}`}>
      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex items-center min-w-0">
          {locked && (
            <button onClick={onRequestChange} className="mr-2 text-zinc-500 hover:text-emerald-500 transition-colors shrink-0" title="Demander une modification au coach">
              <Lock className="w-4 h-4" />
            </button>
          )}
          <span className={`text-sm font-medium break-words ${locked ? 'text-zinc-500' : 'text-zinc-300'}`}>{label}</span>
        </div>
        {macros && (
          <span className="text-xs text-zinc-500 mt-0.5">
            {Math.round(macros.kcal)} kcal • {Number(macros.protein).toFixed(1).replace(/\.0$/, "")}g P • {Number(macros.carbs).toFixed(1).replace(/\.0$/, "")}g G • {Number(macros.fat).toFixed(1).replace(/\.0$/, "")}g L
          </span>
        )}
        {visualMeasure && (
          <span className={`text-xs font-medium mt-1 ${locked ? 'text-zinc-500' : 'text-emerald-400/90'}`}>
            Repère : {visualMeasure}
          </span>
        )}
      </div>
      <div className="flex items-center shrink-0">
        <input 
          type="number"
          value={draft}
          min={0}
          step={step}
          disabled={locked}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            if (draft === '' || isNaN(Number(draft))) {
              setDraft(String(value ?? 0));
            }
          }}
          onChange={(e) => {
            const raw = e.target.value;
            setDraft(raw);
            if (raw === '') return;
            const parsed = Number(raw);
            if (!isNaN(parsed) && parsed >= 0) {
              onChange(parsed);
            }
          }}
          className={`w-16 text-right text-sm font-bold bg-transparent border-none focus:ring-0 focus:outline-none p-0 ${locked ? 'text-zinc-500 cursor-not-allowed' : 'text-zinc-50'}`}
        />
        <span className={`ml-1 text-sm font-medium ${locked ? 'text-zinc-600' : 'text-zinc-400'}`}>{unit}</span>
      </div>
    </div>
  );
};

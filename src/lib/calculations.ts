import { MealPlanConfig, Food, PrepMyMeal, Supplement, CustomMeal, MealItem } from '../types';
import { genericFoodsDB } from '../data/genericFoodsDB';
import { defaultSupplements } from '../data/defaultData';
import { isFoodExcluded } from './exclusions';
import { getFoodCanonicalIdentity } from './recommendationEngine';

export interface PlanCorrectionSuggestion {
  id: string;
  label: string;
  description: string;
  actionType:
    | 'switch_pmm_midi_only'
    | 'switch_pmm_soir_only'
    | 'remove_pmm'
    | 'add_recommended_foods'
    | 'add_food'
    | 'disable_pmm_sides'
    | 'disable_dessert'
    | 'enable_snack';
  foodIdsToAdd?: string[];
  foodId?: string;
}

export interface PlanBlockerOption {
  id: string;
  label: string;
  meta?: string;
  actionType:
    | 'add_food'
    | 'switch_pmm_midi_only'
    | 'switch_pmm_soir_only'
    | 'remove_pmm'
    | 'disable_pmm_sides'
    | 'disable_dessert'
    | 'enable_snack';
  foodId?: string;
}

export interface PlanBlocker {
  id: string;
  severity: 'error' | 'warning';
  category: 'culinary' | 'macros' | 'pmm';
  title: string;
  explanation: string;
  options: PlanBlockerOption[];
}

export interface PlanFeasibilityReport {
  isBalanced: boolean;
  isCulinaryCoherent: boolean;
  severity: 'ok' | 'warning' | 'impossible';
  actual: { kcal: number; protein: number; carbs: number; fat: number };
  targets: { kcal: number; protein: number; carbs: number; fat: number };
  deltas: { kcal: number; protein: number; carbs: number; fat: number };
  reasons: string[];
  blockers: PlanBlocker[];
  suggestions: PlanCorrectionSuggestion[];
}

function findFoodById(id: string, foods: Food[]): Food | undefined {
  return foods.find(f => f.id === id) || genericFoodsDB.find(f => f.id === id);
}

export function calculateMealPlanMacros(
  plan: MealPlanConfig,
  foods: Food[],
  prepMyMeals: PrepMyMeal[],
  supplements: Supplement[],
  allowedFoodIds?: string[],
  allowedSupplementIds?: string[]
) {
  let kcal = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;

  if (plan.isCustom && plan.customMeals && Array.isArray(plan.customMeals)) {
    plan.customMeals.forEach(meal => {
      if (meal.items && Array.isArray(meal.items)) {
        meal.items.forEach(item => {
          const food = findFoodById(item.foodId, foods);
          if (food) {
            const factor = food.unit === 'portion' ? (item.quantity || 0) : (item.quantity || 0) / 100;
            kcal += (food.kcal || 0) * factor;
            protein += (food.protein || 0) * factor;
            carbs += (food.carbs || 0) * factor;
            fat += (food.fat || 0) * factor;
          }
        });
      }
      if (meal.pmms && Array.isArray(meal.pmms)) {
        meal.pmms.forEach(pmmItem => {
          const pmm = prepMyMeals.find(p => p.id === pmmItem.id);
          if (pmm) {
            const factor = (pmmItem.quantity || 500) / 1000;
            kcal += (pmm.kcal || 0) * factor;
            protein += (pmm.protein || 0) * factor;
            carbs += (pmm.carbs || 0) * factor;
            fat += (pmm.fat || 0) * factor;
          }
        });
      }
    });

    const effSupIds: string[] | undefined = allowedSupplementIds ?? (plan as any).allowedSupplementIds;
    if (Array.isArray(effSupIds)) {
      const supPool = supplements && supplements.length > 0 ? supplements : defaultSupplements;
      effSupIds.forEach(supId => {
        const sup = supPool.find(s => s.id === supId);
        if (sup) {
          kcal += sup.kcal || 0;
          protein += sup.protein || 0;
          carbs += sup.carbs || 0;
          fat += sup.fat || 0;
        }
      });
    } else {
      const omega3Dose = plan.omega3Dose ?? 1;
      if (omega3Dose > 0) {
        kcal += 27 * omega3Dose;
        fat += 3 * omega3Dose;
      }
    }

    return { kcal, protein, carbs, fat };
  }

  const addMacros = (fId: string, quantity: number, isMlOrG: boolean) => {
    if (allowedFoodIds && !allowedFoodIds.includes(fId)) return;
    const food = findFoodById(fId, foods);
    if (!food) return;
    const factor = isMlOrG ? quantity / 100 : quantity;
    kcal += food.kcal * factor;
    protein += food.protein * factor;
    carbs += food.carbs * factor;
    fat += food.fat * factor;
  };

  const pmm = prepMyMeals.find(p => p.id === plan.prepMyMealId);
  if (pmm) {
    kcal += pmm.kcal;
    protein += pmm.protein;
    carbs += pmm.carbs;
    fat += pmm.fat;
  }

  addMacros('f_whey', plan.wheyG, true);
  addMacros('f_avoine', plan.avoineG, true);
  addMacros('f_fruits_rouges', plan.fruitsRougesG, true);
  addMacros('f_bjorg', plan.bjorgMl, true);
  addMacros('f_banane', plan.bananeG, true);
  addMacros('f_pain_seigle', plan.painSeigleG, true);
  addMacros('f_beurre_cacahuetes', plan.beurreCacahuetesG, true);
  addMacros('f_skyr', plan.skyrG, true);
  addMacros('f_soupe', plan.soupeMl, true);
  addMacros('f_huile_olive', plan.huileOliveG, true);

  const omega3 = supplements.find(s => s.id === 'sup_omega3');
  if (omega3 && plan.omega3Dose > 0) {
    kcal += omega3.kcal * plan.omega3Dose;
    fat += 3 * plan.omega3Dose;
  }

  return { kcal, protein, carbs, fat };
}

function getNormalizedTargets(
  targetKcal: number,
  targetProt: number,
  targetCarbs: number,
  targetFats: number
) {
  const finalKcal = targetKcal && targetKcal > 0 ? Math.round(targetKcal) : 2600;
  const finalProt = targetProt && targetProt > 0 ? Math.round(targetProt) : Math.round((finalKcal * 0.25) / 4);
  const finalFats = targetFats && targetFats > 0 ? Math.round(targetFats) : Math.round((finalKcal * 0.25) / 9);
  const finalCarbs =
    targetCarbs && targetCarbs > 0
      ? Math.round(targetCarbs)
      : Math.max(30, Math.round((finalKcal - finalProt * 4 - finalFats * 9) / 4));
  return { finalKcal, finalProt, finalCarbs, finalFats };
}

export function classifyFoodRoles(f: Food) {
  const n = (f.name || '').toLowerCase();
  const fam = (f.family || '').toLowerCase();

  const isSoup = n.includes('soupe') || n.includes('gaspacho');
  const isAvocado = n.includes('avocat');

  const isDrink =
    !isSoup &&
    !n.includes('skyr') &&
    !n.includes('petit-suisse') &&
    !n.includes('petits-suisses') &&
    !n.includes('yaourt') &&
    !n.includes('fromage') &&
    (fam.includes('boisson') ||
      n.includes('boisson') ||
      /\blait\b/.test(n) ||
      n.includes('bjorg') ||
      f.unit === '100ml');

  const isSweetDessert =
    fam.includes('dessert') ||
    fam.includes('biscuit') ||
    n.includes('compote') ||
    (n.includes('chocolat') && !n.includes('gainer') && !n.includes('whey')) ||
    n.includes('miel');

  const isFruit =
    !isSweetDessert &&
    ((fam.includes('fruit') && !fam.includes('coque') && !fam.includes('mer')) ||
      n.includes('banane') ||
      n.includes('fruits rouges') ||
      n.includes('fraise') ||
      n.includes('myrtille') ||
      n.includes('framboise') ||
      (n.includes('pomme') && !n.includes('pomme de terre')));

  const isVeggie =
    !isDrink &&
    !isAvocado &&
    !isFruit &&
    !isSweetDessert &&
    (isSoup ||
      fam.includes('légume') ||
      n.includes('brocoli') ||
      n.includes('haricot') ||
      n.includes('courgette') ||
      n.includes('salade') ||
      n.includes('mâche') ||
      n.includes('mache') ||
      n.includes('roquette') ||
      n.includes('tomate') ||
      n.includes('épinard') ||
      n.includes('epinard') ||
      n.includes('concombre') ||
      n.includes('champignon'));

  const isDairyProt =
    fam.includes('skyr') ||
    n.includes('skyr') ||
    n.includes('fromage blanc') ||
    n.includes('petit-suisse') ||
    n.includes('petits-suisses') ||
    n.includes('yaourt') ||
    n.includes('whey') ||
    n.includes('gainer');

  const isEgg =
    fam.includes('œuf') ||
    fam.includes('oeuf') ||
    n.includes('oeuf') ||
    n.includes('œuf');

  const isSavoryFat = !isDrink && ((n.includes('huile') && f.fat >= 50) || isAvocado);

  const isSnackFat =
    !isDrink &&
    f.fat >= 12 &&
    (n.includes('cacahuète') ||
      n.includes('cacahuete') ||
      n.includes('amande') ||
      n.includes('noix') ||
      n.includes('noisette') ||
      n.includes('chia'));

  const isFat =
    !isDrink &&
    (isSavoryFat ||
      isSnackFat ||
      fam.includes('matière') ||
      fam.includes('oléagineux') ||
      (f.fat >= 14 && f.fat > f.protein && f.fat > f.carbs));

  const isSavoryMeatFishProt =
    !isDairyProt &&
    !isSnackFat &&
    !isAvocado &&
    !isSweetDessert &&
    (fam.includes('viande') ||
      fam.includes('poisson') ||
      fam.includes('fruits de mer') ||
      fam.includes('charcuterie') ||
      fam.includes('protéine') ||
      isEgg ||
      n.includes('poulet') ||
      n.includes('dinde') ||
      n.includes('thon') ||
      n.includes('saumon') ||
      n.includes('steak') ||
      n.includes('boeuf') ||
      n.includes('bœuf') ||
      n.includes('cabillaud') ||
      n.includes('colin') ||
      n.includes('crevette') ||
      n.includes('jambon') ||
      n.includes('tofu') ||
      (f.protein >= 14 && f.protein >= f.carbs && !fam.includes('fromage') && !fam.includes('oléagineux')));

  const isProtein = isSavoryMeatFishProt || isDairyProt;

  const isBreakfastGrain =
    !isFruit &&
    !isVeggie &&
    !isDrink &&
    !isFat &&
    (n.includes('avoine') ||
      n.includes('muesli') ||
      fam.includes('céréales du petit-déjeuner') ||
      n.includes('galette'));

  const isBreadOrWrap =
    !isFruit &&
    !isVeggie &&
    !isDrink &&
    !isFat &&
    (fam.includes('pain') || fam.includes('wrap') || n.includes('pain') || n.includes('wrap') || n.includes('tortilla'));

  const isSavoryHotStarch =
    !isFruit &&
    !isVeggie &&
    !isDrink &&
    !isFat &&
    !isBreakfastGrain &&
    (n.includes('riz') ||
      n.includes('pâte') ||
      n.includes('pates') ||
      n.includes('spaghetti') ||
      n.includes('penne') ||
      n.includes('patate') ||
      n.includes('pomme de terre') ||
      n.includes('quinoa') ||
      n.includes('lentille') ||
      n.includes('pois chiche') ||
      n.includes('semoule') ||
      n.includes('boulgour') ||
      fam.includes('pâte') ||
      fam.includes('pommes de terre') ||
      fam.includes('légumineuse'));

  const isSavoryCarb = isSavoryHotStarch || isBreadOrWrap;

  const isCarb =
    isSavoryCarb ||
    isBreakfastGrain ||
    (!isFruit && !isVeggie && !isDrink && !isFat && !isProtein && !isSweetDessert && f.carbs >= 14 && f.carbs > f.protein);

  return {
    isDrink,
    isVeggie,
    isFruit,
    isSweetDessert,
    isDairyProt,
    isEgg,
    isSavoryMeatFishProt,
    isProtein,
    isSavoryFat,
    isSnackFat,
    isFat,
    isBreakfastGrain,
    isBreadOrWrap,
    isSavoryHotStarch,
    isSavoryCarb,
    isCarb
  };
}

type MealRoleKind = 'breakfast' | 'savory_lunch' | 'snack' | 'savory_dinner' | 'pmm';

type BoundsContext = {
  pmmTightCarbs?: boolean;
  dualPmmMode?: boolean;
  singleFreeMeal?: boolean;
};

function getMealBoundsForItem(
  food: Food,
  mealKind: MealRoleKind,
  finalCarbs: number,
  isDessertItem: boolean = false,
  ctx?: BoundsContext
): { min: number; max: number } {
  const tightCarbs = Boolean(ctx?.pmmTightCarbs);
  const dualPmm = Boolean(ctx?.dualPmmMode);
  const singleFree = Boolean(ctx?.singleFreeMeal);

  if (food.unit === 'portion') {
    return { min: isDessertItem && !tightCarbs ? 1 : 0, max: 6 };
  }
  const r = classifyFoodRoles(food);
  const n = (food.name || '').toLowerCase();

  if (isDessertItem) {
    if (n.includes('chocolat')) {
      return { min: tightCarbs ? 0 : 10, max: singleFree ? 50 : dualPmm ? 45 : 30 };
    }
    if (r.isDairyProt) {
      return { min: tightCarbs ? 0 : 50, max: dualPmm ? 260 : 200 };
    }
    return { min: tightCarbs ? 0 : 50, max: 200 };
  }

  if (r.isVeggie) {
    if (mealKind === 'savory_lunch' || mealKind === 'savory_dinner') {
      return { min: 60, max: 320 };
    }
    return { min: 0, max: 200 };
  }

  if (n.includes('huile')) {
    return { min: 0, max: singleFree ? 35 : 30 };
  }

  if (r.isFat) {
    if (n.includes('avocat')) {
      return { min: 0, max: singleFree ? 220 : dualPmm ? 185 : 160 };
    }
    if (n.includes('chocolat')) {
      return { min: 0, max: singleFree ? 50 : 40 };
    }
    return { min: 0, max: singleFree ? 95 : dualPmm ? 85 : 75 };
  }

  if (r.isDrink) {
    return { min: 0, max: singleFree ? 320 : 250 };
  }

  if (r.isFruit) {
    return { min: 0, max: singleFree ? 300 : 250 };
  }

  if (r.isDairyProt) {
    if (n.includes('whey') || n.includes('gainer')) return { min: 0, max: singleFree ? 105 : 90 };
    return { min: 0, max: singleFree ? 550 : dualPmm ? 500 : 450 };
  }

  if (r.isSavoryMeatFishProt) {
    if (mealKind === 'savory_lunch' || mealKind === 'savory_dinner') {
      return { min: r.isEgg ? 60 : 70, max: 400 };
    }
    return { min: 0, max: singleFree ? 300 : dualPmm ? 280 : 260 };
  }

  if (r.isSavoryCarb) {
    if (mealKind === 'savory_lunch' || mealKind === 'savory_dinner') {
      const isDryOrBread = r.isBreadOrWrap || n.includes('cru');
      return {
        min: finalCarbs >= 90 && !tightCarbs ? (isDryOrBread ? 40 : 60) : 0,
        max: isDryOrBread ? 220 : 500
      };
    }
    return { min: 0, max: singleFree ? 280 : 240 };
  }

  if (r.isBreakfastGrain) {
    return {
      min: mealKind === 'breakfast' && finalCarbs >= 90 && !tightCarbs ? 30 : 0,
      max: singleFree ? 220 : 180
    };
  }

  return { min: 0, max: 400 };
}

export function autoBalancePlan(
  basePlan: MealPlanConfig,
  targetKcal: number,
  targetProt: number,
  targetCarbs: number,
  targetFats: number,
  allowedFoodIds: string[],
  foods: Food[],
  pmms: PrepMyMeal[],
  preferences: any
): MealPlanConfig {
  const newPlan: MealPlanConfig = {
    ...basePlan,
    isCustom: true,
    customMeals: [],
    omega3Dose: basePlan.omega3Dose ?? 1
  };

  const userSupIds: string[] | undefined = preferences?.allowedSupplementIds;
  if (Array.isArray(userSupIds)) {
    (newPlan as any).allowedSupplementIds = userSupIds;
  }

  // 1. Resolve Prep My Meal (prioritize keeping PMM on Midi and/or Soir when enabled)
  const userPmmIds: string[] = preferences?.allowedPmmIds || [];
  const hasSelectedPmms = Array.isArray(userPmmIds) && userPmmIds.length > 0;

  // 2. Authoritative Targets
  const { finalKcal, finalProt, finalCarbs, finalFats } = getNormalizedTargets(
    targetKcal,
    targetProt,
    targetCarbs,
    targetFats
  );

  // 4. Prep My Meal distribution
  const pmmDistribution: 'midi_soir' | 'midi_only' | 'soir_only' =
    basePlan.pmmDistribution || preferences?.pmmDistribution || 'midi_soir';
  newPlan.pmmDistribution = pmmDistribution;

  let chosenPmm: PrepMyMeal | null = null;
  let resolvedPmmId = 'sans_pmm';

  if (hasSelectedPmms && basePlan.prepMyMealId !== 'sans_pmm') {
    const validRequestedPmm =
      basePlan.prepMyMealId &&
      basePlan.prepMyMealId !== 'auto' &&
      userPmmIds.includes(basePlan.prepMyMealId)
        ? pmms.find(p => p.id === basePlan.prepMyMealId)
        : null;

    if (validRequestedPmm) {
      chosenPmm = validRequestedPmm;
    } else {
      // Pick the PMM from user's authorized selection that leaves the healthiest macro headroom
      const pmmFactor = pmmDistribution === 'midi_soir' ? 1.0 : 0.5;
      const candidatePmms = userPmmIds
        .map(id => pmms.find(p => p.id === id))
        .filter((p): p is PrepMyMeal => Boolean(p));

      if (candidatePmms.length > 0) {
        chosenPmm = [...candidatePmms].sort((a, b) => {
          const scorePmm = (p: PrepMyMeal) => {
            const pk = (p.kcal || 0) * pmmFactor;
            const pp = (p.protein || 0) * pmmFactor;
            const pc = (p.carbs || 0) * pmmFactor;
            const pf = (p.fat || 0) * pmmFactor;
            const overK = Math.max(0, pk - finalKcal * 0.85);
            const overP = Math.max(0, pp - finalProt);
            const overC = Math.max(0, pc - finalCarbs);
            const overF = Math.max(0, pf - finalFats);
            // Mildly favor PMMs whose macro share aligns with the daily fat/carb balance (avoids starving free meals)
            const idealFatShare = finalFats * (pmmFactor === 1 ? 0.45 : 0.28);
            const idealCarbShare = finalCarbs * (pmmFactor === 1 ? 0.5 : 0.3);
            const shapePenalty = Math.abs(pf - idealFatShare) * 1.5 + Math.abs(pc - idealCarbShare) * 0.4;
            return overK * 4 + overP * 12 + overC * 12 + overF * 25 + shapePenalty + Math.abs(pk - finalKcal * 0.45) * 0.1;
          };
          return scorePmm(a) - scorePmm(b);
        })[0];
      }
    }
    if (chosenPmm) {
      resolvedPmmId = chosenPmm.id;
    }
  }
  newPlan.prepMyMealId = resolvedPmmId;

  const clientExclusions: string[] = [
    ...(preferences?.dietaryExclusions || []),
    ...(preferences?.intolerances || []),
    ...(preferences?.dietaryRestriction ? [preferences.dietaryRestriction] : [])
  ];

  // 3. Strictly build deduplicated authorized pool from allowedFoodIds (respecting exclusions)
  const uniqueAuthorizedMap = new Map<string, Food>();
  if (Array.isArray(allowedFoodIds) && allowedFoodIds.length > 0) {
    for (const id of allowedFoodIds) {
      const f = findFoodById(id, foods);
      if (f && f.family !== 'Compléments' && !isFoodExcluded(f, clientExclusions).excluded) {
        uniqueAuthorizedMap.set(f.id, f);
      }
    }
  }
  const authorizedFoods = Array.from(uniqueAuthorizedMap.values());

  const hasPmmAtLunch = Boolean(chosenPmm) && (pmmDistribution === 'midi_soir' || pmmDistribution === 'midi_only');
  const hasPmmAtDinner = Boolean(chosenPmm) && (pmmDistribution === 'midi_soir' || pmmDistribution === 'soir_only');
  const dualPmmMode = hasPmmAtLunch && hasPmmAtDinner;
  const pmmMacroFactor = dualPmmMode ? 1 : (hasPmmAtLunch || hasPmmAtDinner ? 0.5 : 0);
  const pmmCarbs = chosenPmm ? (chosenPmm.carbs || 0) * pmmMacroFactor : 0;
  const pmmFats = chosenPmm ? (chosenPmm.fat || 0) * pmmMacroFactor : 0;
  const remCarbsAfterPmm = finalCarbs - pmmCarbs;
  const remFatAfterPmm = finalFats - pmmFats;
  const pmmTightCarbs = pmmCarbs >= finalCarbs * 0.50 || remCarbsAfterPmm <= 75;

  // 5. Preferences
  const allowPmmSides = preferences?.pmmSavorySides === 'oui';
  const wantsDessert = preferences?.dessertPreference === 'oui';
  const dessertMeals: ('Midi' | 'Soir')[] = preferences?.dessertMeals || [];
  const dessertTypes: string[] = preferences?.dessertTypes || [];
  const textures: string[] = preferences?.mealTextures || [];
  const rawBreakfastPref: string | undefined = preferences?.breakfastPreference;
  const breakfastPref: 'salé' | 'sucré' | 'aucun' =
    rawBreakfastPref === 'aucun'
      ? 'aucun'
      : rawBreakfastPref === 'salé' || (rawBreakfastPref !== 'sucré' && textures.includes('Petit-déjeuner salé') && !textures.includes('Petit-déjeuner sucré'))
      ? 'salé'
      : 'sucré';

  const rawSnacksCount = preferences?.snacksCount ?? preferences?.snackCount;
  const wantsSnack = rawSnacksCount === undefined ? true : Number(rawSnacksCount) > 0;
  const freeMealCount =
    (breakfastPref !== 'aucun' ? 1 : 0) +
    (wantsSnack ? 1 : 0) +
    (!hasPmmAtLunch ? 1 : 0) +
    (!hasPmmAtDinner ? 1 : 0);
  const boundsCtx: BoundsContext = {
    pmmTightCarbs,
    dualPmmMode,
    singleFreeMeal: dualPmmMode && freeMealCount <= 1
  };

  const pickAuthorized = (
    predicate: (f: Food) => boolean,
    avoidCanonicalKeys: string[] = [],
    sortBy?: (a: Food, b: Food) => number
  ): Food | null => {
    const avoidSet = new Set(avoidCanonicalKeys);
    const preferred = authorizedFoods.filter(
      f => !avoidSet.has(getFoodCanonicalIdentity(f).canonicalKey) && predicate(f)
    );
    const list = preferred.length > 0 ? preferred : authorizedFoods.filter(predicate);
    if (list.length === 0) return null;
    if (sortBy) {
      return [...list].sort(sortBy)[0];
    }
    return list[0];
  };

  const sortByProteinDensity = (a: Food, b: Food) => {
    const densA = (a.protein || 0) / Math.max(a.kcal || 1, 1);
    const densB = (b.protein || 0) / Math.max(b.kcal || 1, 1);
    return densB - densA;
  };

  const getDessertForMeal = (mealType: 'Midi' | 'Soir', avoidKeys: string[] = []): Food | null => {
    if (!wantsDessert || !dessertMeals.includes(mealType)) return null;

    // When dual PMM leaves a big fat gap and tight carbs, favor dark chocolate or skyr over high-carb fruit
    if (dualPmmMode && remFatAfterPmm >= 40 && dessertTypes.includes('chocolat_noir')) {
      const choc = pickAuthorized(f => f.name.toLowerCase().includes('chocolat') && classifyFoodRoles(f).isSweetDessert, avoidKeys);
      if (choc) return choc;
    }
    if (dessertTypes.includes('skyr_laitage')) {
      const dairy = pickAuthorized(f => classifyFoodRoles(f).isDairyProt && !f.name.toLowerCase().includes('whey') && !f.name.toLowerCase().includes('gainer'), avoidKeys);
      if (dairy) return dairy;
    }
    if (dessertTypes.includes('chocolat_noir')) {
      const choc = pickAuthorized(f => f.name.toLowerCase().includes('chocolat') && classifyFoodRoles(f).isSweetDessert, avoidKeys);
      if (choc) return choc;
    }
    if (dessertTypes.includes('compote')) {
      const compote = pickAuthorized(
        f => f.name.toLowerCase().includes('compote') || f.name.toLowerCase().includes('purée de pomme'),
        avoidKeys
      );
      if (compote) return compote;
    }
    if (dessertTypes.includes('fruits_frais') || dessertTypes.length === 0) {
      const fruit = pickAuthorized(f => classifyFoodRoles(f).isFruit, avoidKeys);
      if (fruit) return fruit;
    }
    return null;
  };

  // --- MATIN SELECTION ---
  let breakfastCarb: Food | null = null;
  let breakfastProt: Food | null = null;
  let breakfastFruit: Food | null = null;
  let breakfastLiquid: Food | null = null;
  let breakfastFat: Food | null = null;
  let breakfastVeggie: Food | null = null;

  if (breakfastPref === 'salé') {
    breakfastProt =
      pickAuthorized(f => classifyFoodRoles(f).isEgg) ||
      pickAuthorized(f => {
        const n = f.name.toLowerCase();
        return classifyFoodRoles(f).isSavoryMeatFishProt && (n.includes('dinde') || n.includes('jambon') || n.includes('poulet'));
      });
    breakfastCarb = pickAuthorized(f => classifyFoodRoles(f).isBreadOrWrap);
    breakfastFat =
      pickAuthorized(f => f.name.toLowerCase().includes('avocat')) ||
      (dualPmmMode ? pickAuthorized(f => classifyFoodRoles(f).isSavoryFat) : null) ||
      (dualPmmMode ? pickAuthorized(f => classifyFoodRoles(f).isSnackFat) : null);
    breakfastVeggie = pickAuthorized(f => {
      const n = f.name.toLowerCase();
      return classifyFoodRoles(f).isVeggie && (n.includes('tomate') || n.includes('concombre') || n.includes('mâche') || n.includes('roquette'));
    });
  } else if (breakfastPref === 'sucré') {
    breakfastCarb =
      pickAuthorized(f => classifyFoodRoles(f).isBreakfastGrain) ||
      pickAuthorized(f => classifyFoodRoles(f).isBreadOrWrap);
    breakfastProt =
      pickAuthorized(f => classifyFoodRoles(f).isDairyProt && !f.name.toLowerCase().includes('gainer')) ||
      pickAuthorized(f => classifyFoodRoles(f).isDairyProt) ||
      pickAuthorized(f => classifyFoodRoles(f).isEgg);
    breakfastFruit = pickAuthorized(f => classifyFoodRoles(f).isFruit);
    // Only include plant milk if porridge/avoine or whey/gainer/smoothie!
    const usesPorridgeOrShake =
      Boolean(breakfastCarb && classifyFoodRoles(breakfastCarb).isBreakfastGrain && breakfastCarb.name.toLowerCase().includes('avoine')) ||
      Boolean(breakfastProt && (breakfastProt.name.toLowerCase().includes('whey') || breakfastProt.name.toLowerCase().includes('gainer'))) ||
      textures.includes('Smoothies');
    if (usesPorridgeOrShake) {
      breakfastLiquid = pickAuthorized(f => classifyFoodRoles(f).isDrink);
    }
    breakfastFat = pickAuthorized(f => classifyFoodRoles(f).isSnackFat);
  }

  // --- MIDI SELECTION (SAVORY ONLY) ---
  const lunchProt = pickAuthorized(
    f => {
      const n = f.name.toLowerCase();
      return classifyFoodRoles(f).isSavoryMeatFishProt && !n.includes('blanc d\'œuf') && !n.includes('blanc d\'oeuf');
    },
    [],
    sortByProteinDensity
  ) || pickAuthorized(f => classifyFoodRoles(f).isSavoryMeatFishProt, [], sortByProteinDensity);

  const lunchCarb =
    pickAuthorized(f => classifyFoodRoles(f).isSavoryHotStarch) ||
    pickAuthorized(f => classifyFoodRoles(f).isBreadOrWrap);

  const lunchVeggie = pickAuthorized(f => classifyFoodRoles(f).isVeggie);
  const lunchFat = pickAuthorized(f => classifyFoodRoles(f).isSavoryFat);

  // --- SOIR SELECTION (SAVORY ONLY, distinct from lunch when possible) ---
  const lunchProtKey = lunchProt ? [getFoodCanonicalIdentity(lunchProt).canonicalKey] : [];
  const lunchCarbKey = lunchCarb ? [getFoodCanonicalIdentity(lunchCarb).canonicalKey] : [];
  const lunchVeggieKey = lunchVeggie ? [getFoodCanonicalIdentity(lunchVeggie).canonicalKey] : [];

  const dinnerProt =
    pickAuthorized(
      f => {
        const n = f.name.toLowerCase();
        return classifyFoodRoles(f).isSavoryMeatFishProt && !n.includes('blanc d\'œuf') && !n.includes('blanc d\'oeuf');
      },
      lunchProtKey,
      sortByProteinDensity
    ) || lunchProt;

  const dinnerCarb =
    pickAuthorized(f => classifyFoodRoles(f).isSavoryHotStarch, lunchCarbKey) ||
    pickAuthorized(f => classifyFoodRoles(f).isBreadOrWrap, lunchCarbKey) ||
    lunchCarb;

  const dinnerVeggie =
    pickAuthorized(f => classifyFoodRoles(f).isVeggie, lunchVeggieKey) || lunchVeggie;

  const dinnerFat = lunchFat;

  // --- COLLATION SELECTION (SWEET/DAIRY/NUTS SNACK) ---
  const breakfastProtKey = breakfastProt ? [getFoodCanonicalIdentity(breakfastProt).canonicalKey] : [];
  const breakfastFruitKey = breakfastFruit ? [getFoodCanonicalIdentity(breakfastFruit).canonicalKey] : [];

  const snackProt =
    pickAuthorized(f => classifyFoodRoles(f).isDairyProt, breakfastProtKey, sortByProteinDensity) ||
    pickAuthorized(f => classifyFoodRoles(f).isDairyProt, [], sortByProteinDensity) ||
    pickAuthorized(f => classifyFoodRoles(f).isEgg, breakfastProtKey);

  const snackCarb =
    pickAuthorized(f => classifyFoodRoles(f).isFruit, breakfastFruitKey) ||
    pickAuthorized(f => classifyFoodRoles(f).isFruit) ||
    pickAuthorized(f => f.name.toLowerCase().includes('galette'));

  const snackFat = pickAuthorized(f => classifyFoodRoles(f).isSnackFat);

  const lunchDessert = getDessertForMeal('Midi');
  const dinnerDessert = getDessertForMeal('Soir', lunchDessert ? [getFoodCanonicalIdentity(lunchDessert).canonicalKey] : []);

  const meals: CustomMeal[] = [];
  const mealKinds: MealRoleKind[] = [];
  const mealDessertFoodIds: Set<string>[] = [];

  const pushUniqueItem = (items: MealItem[], food: Food | null, defaultQty: number, dessertSet?: Set<string>) => {
    if (!food || defaultQty <= 0) return;
    if (items.some(i => i.foodId === food.id)) return;
    items.push({ foodId: food.id, quantity: defaultQty });
    if (dessertSet) dessertSet.add(food.id);
  };

  // Matin
  if (breakfastPref !== 'aucun') {
    const matinItems: MealItem[] = [];
    if (breakfastPref === 'salé') {
      pushUniqueItem(matinItems, breakfastProt, 120);
      pushUniqueItem(matinItems, breakfastCarb, 70);
      pushUniqueItem(matinItems, breakfastFat, 60);
      pushUniqueItem(matinItems, breakfastVeggie, 80);
    } else {
      pushUniqueItem(matinItems, breakfastCarb, 65);
      pushUniqueItem(matinItems, breakfastProt, 200);
      pushUniqueItem(matinItems, breakfastFruit, 100);
      pushUniqueItem(matinItems, breakfastLiquid, 180);
      if (breakfastFat && (!wantsSnack || (hasPmmAtLunch && hasPmmAtDinner))) {
        pushUniqueItem(matinItems, breakfastFat, 15);
      }
    }
    meals.push({
      name: breakfastPref === 'salé' ? 'Matin (Petit-déjeuner salé)' : 'Matin (Petit-déjeuner équilibré)',
      items: matinItems,
      pmms: []
    });
    mealKinds.push('breakfast');
    mealDessertFoodIds.push(new Set());
  }

  // Midi
  const midiItems: MealItem[] = [];
  const midiDesserts = new Set<string>();
  if (hasPmmAtLunch && chosenPmm) {
    if (allowPmmSides) {
      pushUniqueItem(midiItems, lunchVeggie, 150);
    }
    pushUniqueItem(midiItems, lunchDessert, 100, midiDesserts);
    meals.push({
      name: `Midi (${chosenPmm.name} - 1/2 barquette XL)`,
      items: midiItems,
      pmms: [{ id: chosenPmm.id, quantity: 500 }]
    });
    mealKinds.push('pmm');
    mealDessertFoodIds.push(midiDesserts);
  } else {
    pushUniqueItem(midiItems, lunchProt, 150);
    pushUniqueItem(midiItems, lunchCarb, 150);
    pushUniqueItem(midiItems, lunchVeggie, 150);
    pushUniqueItem(midiItems, lunchFat, 10);
    pushUniqueItem(midiItems, lunchDessert, 100, midiDesserts);
    meals.push({
      name: 'Midi (Déjeuner équilibré)',
      items: midiItems,
      pmms: []
    });
    mealKinds.push('savory_lunch');
    mealDessertFoodIds.push(midiDesserts);
  }

  // Collation (only if wantsSnack)
  if (wantsSnack) {
    const snackItems: MealItem[] = [];
    pushUniqueItem(snackItems, snackProt, 150);
    pushUniqueItem(snackItems, snackCarb, 100);
    pushUniqueItem(snackItems, snackFat, 20);
    meals.push({
      name: 'Collation (Recharge saine)',
      items: snackItems,
      pmms: []
    });
    mealKinds.push('snack');
    mealDessertFoodIds.push(new Set());
  }

  // Soir
  const soirItems: MealItem[] = [];
  const soirDesserts = new Set<string>();
  if (hasPmmAtDinner && chosenPmm) {
    if (allowPmmSides) {
      pushUniqueItem(soirItems, dinnerVeggie, 150);
    }
    pushUniqueItem(soirItems, dinnerDessert, 100, soirDesserts);
    meals.push({
      name: `Soir (${chosenPmm.name} - 1/2 barquette XL)`,
      items: soirItems,
      pmms: [{ id: chosenPmm.id, quantity: 500 }]
    });
    mealKinds.push('pmm');
    mealDessertFoodIds.push(soirDesserts);
  } else {
    pushUniqueItem(soirItems, dinnerProt, 150);
    pushUniqueItem(soirItems, dinnerCarb, 140);
    pushUniqueItem(soirItems, dinnerVeggie, 160);
    pushUniqueItem(soirItems, dinnerFat, 10);
    pushUniqueItem(soirItems, dinnerDessert, 100, soirDesserts);
    meals.push({
      name: 'Soir (Dîner équilibré)',
      items: soirItems,
      pmms: []
    });
    mealKinds.push('savory_dinner');
    mealDessertFoodIds.push(soirDesserts);
  }

  newPlan.customMeals = meals;

  // Pass 1: Optimize with strict culinary meal bounds
  optimizePlanItems(
    newPlan,
    finalKcal,
    finalProt,
    finalCarbs,
    finalFats,
    foods,
    pmms,
    allowedFoodIds,
    undefined,
    userSupIds,
    mealKinds,
    mealDessertFoodIds,
    boundsCtx
  );

  // Gap-Closure Pass: STRICTLY respect culinary meal appropriateness (NEVER put fruit into savory lunch/dinner, NEVER put tuna/olive oil into sweet breakfast/snack!)
  const checkMacrosAndAugment = () => {
    const usedFoodIds = new Set<string>();
    const usedCanonicalKeys = new Set<string>();
    newPlan.customMeals?.forEach(m =>
      m.items.forEach(it => {
        usedFoodIds.add(it.foodId);
        const f = findFoodById(it.foodId, foods);
        if (f) usedCanonicalKeys.add(getFoodCanonicalIdentity(f).canonicalKey);
      })
    );

    const current = calculateMealPlanMacros(newPlan, foods, pmms, defaultSupplements, allowedFoodIds, userSupIds);
    const remProt = finalProt - current.protein;
    const remCarbs = finalCarbs - current.carbs;
    const remFat = finalFats - current.fat;
    const remKcal = finalKcal - current.kcal;

    const findMealIndexByKind = (kind: MealRoleKind) => mealKinds.indexOf(kind);
    const lunchIdx = findMealIndexByKind('savory_lunch');
    const dinnerIdx = findMealIndexByKind('savory_dinner');
    const breakfastIdx = findMealIndexByKind('breakfast');
    const snackIdx = findMealIndexByKind('snack');
    const pmmIndices = mealKinds.map((k, idx) => (k === 'pmm' ? idx : -1)).filter(idx => idx >= 0);

    let added = false;

    const addIfSafe = (mealIdx: number, cand: Food, qty: number, markAsDessert: boolean = false) => {
      if (mealIdx < 0 || !newPlan.customMeals?.[mealIdx]) return false;
      if (newPlan.customMeals[mealIdx].items.some(it => it.foodId === cand.id)) return false;
      newPlan.customMeals[mealIdx].items.push({ foodId: cand.id, quantity: qty });
      if (markAsDessert && mealDessertFoodIds[mealIdx]) {
        mealDessertFoodIds[mealIdx].add(cand.id);
      }
      usedFoodIds.add(cand.id);
      usedCanonicalKeys.add(getFoodCanonicalIdentity(cand).canonicalKey);
      return true;
    };

    // Need more protein? Route dairy/eggs to Matin/Collation (or PMM dessert if wantsDessert) and meat/fish strictly to free savory Midi/Soir!
    if (remProt > 3.5) {
      const leanUnused = authorizedFoods
        .filter(f => !usedFoodIds.has(f.id) && !usedCanonicalKeys.has(getFoodCanonicalIdentity(f).canonicalKey) && f.protein >= 8 && !classifyFoodRoles(f).isFat)
        .sort(sortByProteinDensity);

      const leanAll = authorizedFoods
        .filter(f => f.protein >= 8 && !classifyFoodRoles(f).isFat)
        .sort(sortByProteinDensity);

      const tryAddProtList = (list: Food[]) => {
        for (const cand of list) {
          const r = classifyFoodRoles(cand);
          if (r.isDairyProt) {
            const targetOrder = [snackIdx, breakfastIdx, ...(wantsDessert ? pmmIndices : [])].filter(idx => idx >= 0);
            for (const targetIdx of targetOrder) {
              const isPmmSlot = mealKinds[targetIdx] === 'pmm';
              if (addIfSafe(targetIdx, cand, 150, isPmmSlot)) {
                return true;
              }
            }
          } else if (r.isSavoryMeatFishProt) {
            if (dinnerIdx >= 0 && addIfSafe(dinnerIdx, cand, 100)) return true;
            if (lunchIdx >= 0 && addIfSafe(lunchIdx, cand, 100)) return true;
            if (r.isEgg) {
              const targetOrder = [breakfastIdx, snackIdx].filter(idx => idx >= 0);
              for (const targetIdx of targetOrder) {
                if (addIfSafe(targetIdx, cand, 100)) return true;
              }
            } else if (breakfastPref === 'salé' && breakfastIdx >= 0) {
              const n = cand.name.toLowerCase();
              if (n.includes('dinde') || n.includes('jambon') || n.includes('poulet') || n.includes('saumon')) {
                if (addIfSafe(breakfastIdx, cand, 80)) return true;
              }
            }
          }
        }
        return false;
      };

      if (tryAddProtList(leanUnused) || (dualPmmMode && tryAddProtList(leanAll))) {
        added = true;
      }
    }

    // Need more carbs? Route savory starches to Midi/Soir, and breakfast grains/breads/fruits to Matin/Collation!
    if (remCarbs > 6 || (remKcal > 45 && remCarbs > 0)) {
      const unused = authorizedFoods.filter(
        f => !usedFoodIds.has(f.id) && !usedCanonicalKeys.has(getFoodCanonicalIdentity(f).canonicalKey)
      );

      const savoryCarb = unused.find(f => classifyFoodRoles(f).isSavoryCarb);
      if (savoryCarb && (lunchIdx >= 0 || dinnerIdx >= 0)) {
        const idx = lunchIdx >= 0 ? lunchIdx : dinnerIdx;
        if (addIfSafe(idx, savoryCarb, 100)) added = true;
      } else {
        const sweetOrSnackCarb =
          unused.find(f => {
            const r = classifyFoodRoles(f);
            return r.isFruit || r.isBreakfastGrain || r.isBreadOrWrap || f.name.toLowerCase().includes('galette');
          }) ||
          (dualPmmMode
            ? authorizedFoods.find(f => {
                const r = classifyFoodRoles(f);
                return r.isFruit || r.isBreakfastGrain || r.isBreadOrWrap;
              })
            : undefined);
        if (sweetOrSnackCarb) {
          for (const idx of [snackIdx, breakfastIdx]) {
            if (idx >= 0 && addIfSafe(idx, sweetOrSnackCarb, 100)) {
              added = true;
              break;
            }
          }
        }
      }
    }

    // Need more fat? Route olive oil/avocado strictly to savory Midi/Soir, and in dual-PMM mode leverage ALL culinary-safe fat sources (nuts/PB/chia, avocado, dark chocolate, whole eggs, full-fat dairy/cheese, or olive oil on savory breakfast)!
    if (remFat > 3) {
      const unused = authorizedFoods.filter(
        f => !usedFoodIds.has(f.id) && !usedCanonicalKeys.has(getFoodCanonicalIdentity(f).canonicalKey)
      );
      const savoryFat = unused.find(f => classifyFoodRoles(f).isSavoryFat) || authorizedFoods.find(f => classifyFoodRoles(f).isSavoryFat);
      if (savoryFat && (lunchIdx >= 0 || dinnerIdx >= 0)) {
        for (const idx of [lunchIdx, dinnerIdx]) {
          if (idx >= 0 && addIfSafe(idx, savoryFat, 10)) {
            added = true;
            break;
          }
        }
      } else {
        const isDarkChoc = (f: Food) => f.name.toLowerCase().includes('chocolat') && classifyFoodRoles(f).isSweetDessert && f.fat >= 18;
        const isFullEgg = (f: Food) => classifyFoodRoles(f).isEgg && f.fat >= 8;
        const isRichDairyOrCheese = (f: Food) => {
          const fam = (f.family || '').toLowerCase();
          return (classifyFoodRoles(f).isDairyProt && f.fat >= 5) || (fam.includes('fromage') && f.fat >= 15);
        };

        const orderedCandidates: { food: Food; targets: number[]; defaultQty: number; dessert?: boolean }[] = [];

        const pushCand = (list: Food[], targets: number[], defaultQty: number, dessert = false) => {
          for (const f of list) {
            orderedCandidates.push({ food: f, targets: targets.filter(t => t >= 0), defaultQty, dessert });
          }
        };

        pushCand(unused.filter(f => classifyFoodRoles(f).isSnackFat), [snackIdx, breakfastIdx], 25);
        pushCand(unused.filter(f => f.name.toLowerCase().includes('avocat')), [breakfastIdx, snackIdx], 60);
        pushCand(unused.filter(isDarkChoc), [...(wantsDessert ? pmmIndices : []), snackIdx, breakfastIdx], 20, true);
        pushCand(unused.filter(isFullEgg), [breakfastIdx, snackIdx], 120);
        pushCand(unused.filter(isRichDairyOrCheese), [breakfastIdx, snackIdx], 60);
        if (breakfastPref === 'salé' && breakfastIdx >= 0) {
          pushCand(unused.filter(f => f.name.toLowerCase().includes('huile')), [breakfastIdx], 10);
        }
        // Fallback: allow placing an already-selected fat source in the OTHER free meal (e.g. almonds in Collation if already in Matin)
        pushCand(authorizedFoods.filter(f => classifyFoodRoles(f).isSnackFat), [snackIdx, breakfastIdx], 25);
        pushCand(authorizedFoods.filter(f => f.name.toLowerCase().includes('avocat')), [breakfastIdx, snackIdx], 60);
        pushCand(authorizedFoods.filter(isDarkChoc), [...(wantsDessert ? pmmIndices : []), snackIdx, breakfastIdx], 20, true);

        for (const entry of orderedCandidates) {
          let placed = false;
          for (const idx of entry.targets) {
            const markDessert = Boolean(entry.dessert && mealKinds[idx] === 'pmm');
            if (addIfSafe(idx, entry.food, entry.defaultQty, markDessert)) {
              added = true;
              placed = true;
              break;
            }
          }
          if (placed) break;
        }
      }
    }

    return added;
  };

  for (let augPass = 0; augPass < 4; augPass++) {
    if (!checkMacrosAndAugment()) break;
    optimizePlanItems(
      newPlan,
      finalKcal,
      finalProt,
      finalCarbs,
      finalFats,
      foods,
      pmms,
      allowedFoodIds,
      undefined,
      userSupIds,
      mealKinds,
      mealDessertFoodIds,
      boundsCtx
    );
  }

  // Prune zero-quantity and sub-threshold micro-remnants (<5g/ml, <3g oil) while keeping mealKinds aligned
  const keptMeals: CustomMeal[] = [];
  const keptKinds: MealRoleKind[] = [];
  const keptDesserts: Set<string>[] = [];

  (newPlan.customMeals || []).forEach((meal, idx) => {
    if (meal.items) {
      meal.items = meal.items.filter(item => {
        const fd = findFoodById(item.foodId, foods);
        if (!fd) return false;
        if (fd.unit === 'portion') return item.quantity >= 0.5;
        const isOil = fd.name.toLowerCase().includes('huile');
        return item.quantity >= (isOil ? 3 : 5);
      });
    }
    if ((meal.items && meal.items.length > 0) || (meal.pmms && meal.pmms.length > 0)) {
      keptMeals.push(meal);
      keptKinds.push(mealKinds[idx]);
      keptDesserts.push(mealDessertFoodIds[idx]);
    }
  });
  newPlan.customMeals = keptMeals;

  // Final micro-polish after cleanup (preserving culinary meal minimums)
  optimizePlanItems(
    newPlan,
    finalKcal,
    finalProt,
    finalCarbs,
    finalFats,
    foods,
    pmms,
    allowedFoodIds,
    undefined,
    userSupIds,
    keptKinds,
    keptDesserts,
    boundsCtx
  );

  return newPlan;
}

type PlanAdjustableEntry = {
  mealIndex: number;
  itemIndex: number;
  item: MealItem;
  food: Food;
  min: number;
  max: number;
  kPerUnit: number;
  pPerUnit: number;
  cPerUnit: number;
  fPerUnit: number;
};

function getAdjustableBounds(food: Food): { min: number; max: number } {
  if (food.unit === 'portion') {
    return { min: 0, max: 6 };
  }
  const fam = (food.family || '').toLowerCase();
  const n = (food.name || '').toLowerCase();
  const isVeggie =
    fam.includes('légume') ||
    n.includes('soupe') ||
    n.includes('gaspacho') ||
    n.includes('brocoli') ||
    n.includes('haricot') ||
    n.includes('courgette');
  if (isVeggie && !n.includes('avocat')) return { min: 0, max: 350 };
  if (n.includes('huile')) return { min: 0, max: 22 };
  const isFatSource =
    fam.includes('matière') ||
    fam.includes('oléagineux') ||
    n.includes('beurre') ||
    n.includes('amande') ||
    n.includes('noix') ||
    n.includes('chia');
  if (isFatSource || food.fat >= 25) return { min: 0, max: 60 };
  const isLiquid =
    (fam.includes('boisson') || n.includes('lait') || n.includes('bjorg') || food.unit === '100ml') &&
    !n.includes('soupe') &&
    !n.includes('gaspacho');
  if (isLiquid) return { min: 0, max: 250 };
  const isFruit = fam.includes('fruit') && !fam.includes('mer');
  if (isFruit) return { min: 0, max: 250 };
  const isDairy =
    fam.includes('skyr') ||
    n.includes('skyr') ||
    n.includes('fromage blanc');
  if (isDairy) return { min: 0, max: 450 };
  const isProt =
    fam.includes('viande') ||
    fam.includes('poisson') ||
    fam.includes('œuf') ||
    fam.includes('oeuf') ||
    (food.protein >= 12 && food.protein >= food.carbs);
  if (isProt) return { min: 0, max: 400 };
  if (n.includes('avoine') || n.includes('galette') || fam.includes('pain')) {
    return { min: 0, max: 180 };
  }
  return { min: 0, max: 450 };
}

const W_KCAL = 3.5;
const W_PROT = 4.0;
const W_CARBS = 3.0;
const W_FAT = 3.5;

function computeMacroLoss(
  actual: { kcal: number; protein: number; carbs: number; fat: number },
  targetKcal: number,
  targetProt: number,
  targetCarbs: number,
  targetFats: number
): number {
  const eKcal = actual.kcal - targetKcal;
  const eProt = (actual.protein - targetProt) * 4;
  const eCarbs = (actual.carbs - targetCarbs) * 4;
  const eFat = (actual.fat - targetFats) * 9;
  return (
    W_KCAL * eKcal * eKcal +
    W_PROT * eProt * eProt +
    W_CARBS * eCarbs * eCarbs +
    W_FAT * eFat * eFat
  );
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function optimizePlanItems(
  plan: MealPlanConfig,
  targetKcal: number,
  targetProt: number,
  targetCarbs: number,
  targetFats: number,
  foods: Food[],
  pmms: PrepMyMeal[],
  allowedFoodIds: string[],
  pinnedKeySet?: Set<string>,
  allowedSupplementIds?: string[],
  mealKinds?: MealRoleKind[],
  mealDessertFoodIds?: Set<string>[],
  boundsCtx?: BoundsContext
): void {
  if (!plan.customMeals || plan.customMeals.length === 0) return;

  const entries: PlanAdjustableEntry[] = [];
  plan.customMeals.forEach((meal, mealIndex) => {
    const mKind = mealKinds?.[mealIndex];
    const dessertSet = mealDessertFoodIds?.[mealIndex];
    meal.items?.forEach((item, itemIndex) => {
      const key = `${mealIndex}:${itemIndex}`;
      if (pinnedKeySet && pinnedKeySet.has(key)) return;
      const food = findFoodById(item.foodId, foods);
      if (!food) return;
      const bounds = mKind
        ? getMealBoundsForItem(food, mKind, targetCarbs, Boolean(dessertSet?.has(item.foodId)), boundsCtx)
        : getAdjustableBounds(food);
      const scale = food.unit === 'portion' ? 1 : 0.01;
      entries.push({
        mealIndex,
        itemIndex,
        item,
        food,
        min: bounds.min,
        max: bounds.max,
        kPerUnit: (food.kcal || 0) * scale,
        pPerUnit: (food.protein || 0) * scale,
        cPerUnit: (food.carbs || 0) * scale,
        fPerUnit: (food.fat || 0) * scale
      });
    });
  });

  if (entries.length === 0) return;

  let baseK = 0;
  let baseP = 0;
  let baseC = 0;
  let baseF = 0;

  const totalCurrent = calculateMealPlanMacros(
    plan,
    foods,
    pmms,
    defaultSupplements,
    allowedFoodIds,
    allowedSupplementIds
  );
  baseK = totalCurrent.kcal;
  baseP = totalCurrent.protein;
  baseC = totalCurrent.carbs;
  baseF = totalCurrent.fat;

  for (const e of entries) {
    baseK -= e.kPerUnit * (e.item.quantity || 0);
    baseP -= e.pPerUnit * (e.item.quantity || 0);
    baseC -= e.cPerUnit * (e.item.quantity || 0);
    baseF -= e.fPerUnit * (e.item.quantity || 0);
  }

  const x = entries.map(e => clamp(e.item.quantity || 0, e.min, e.max));

  const totalsFromX = () => {
    let k = baseK;
    let p = baseP;
    let c = baseC;
    let f = baseF;
    for (let i = 0; i < entries.length; i++) {
      k += entries[i].kPerUnit * x[i];
      p += entries[i].pPerUnit * x[i];
      c += entries[i].cPerUnit * x[i];
      f += entries[i].fPerUnit * x[i];
    }
    return { kcal: k, protein: p, carbs: c, fat: f };
  };

  for (let pass = 0; pass < 45; pass++) {
    let maxMove = 0;

    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const tot = totalsFromX();
      const dK = tot.kcal - targetKcal;
      const dP = tot.protein - targetProt;
      const dC = tot.carbs - targetCarbs;
      const dF = tot.fat - targetFats;

      const A =
        W_KCAL * e.kPerUnit * e.kPerUnit +
        W_PROT * 16 * e.pPerUnit * e.pPerUnit +
        W_CARBS * 16 * e.cPerUnit * e.cPerUnit +
        W_FAT * 81 * e.fPerUnit * e.fPerUnit;

      if (A <= 1e-9) continue;

      const halfB =
        W_KCAL * dK * e.kPerUnit +
        W_PROT * 16 * dP * e.pPerUnit +
        W_CARBS * 16 * dC * e.cPerUnit +
        W_FAT * 81 * dF * e.fPerUnit;

      const delta = -halfB / A;
      const next = clamp(x[i] + delta, e.min, e.max);
      if (Math.abs(next - x[i]) > maxMove) maxMove = Math.abs(next - x[i]);
      x[i] = next;
    }

    for (let i = 0; i < entries.length; i++) {
      const ei = entries[i];
      if (ei.kPerUnit <= 1e-6) continue;
      for (let j = i + 1; j < entries.length; j++) {
        const ej = entries[j];
        if (ej.kPerUnit <= 1e-6) continue;

        const ratio = ei.kPerUnit / ej.kPerUnit;
        const dkDir = ei.kPerUnit - ratio * ej.kPerUnit;
        const dpDir = ei.pPerUnit - ratio * ej.pPerUnit;
        const dcDir = ei.cPerUnit - ratio * ej.cPerUnit;
        const dfDir = ei.fPerUnit - ratio * ej.fPerUnit;

        const A =
          W_KCAL * dkDir * dkDir +
          W_PROT * 16 * dpDir * dpDir +
          W_CARBS * 16 * dcDir * dcDir +
          W_FAT * 81 * dfDir * dfDir;

        if (A <= 1e-9) continue;

        const tot = totalsFromX();
        const halfB =
          W_KCAL * (tot.kcal - targetKcal) * dkDir +
          W_PROT * 16 * (tot.protein - targetProt) * dpDir +
          W_CARBS * 16 * (tot.carbs - targetCarbs) * dcDir +
          W_FAT * 81 * (tot.fat - targetFats) * dfDir;

        const tMin = Math.max(ei.min - x[i], (x[j] - ej.max) / ratio);
        const tMax = Math.min(ei.max - x[i], (x[j] - ej.min) / ratio);
        if (tMin > tMax) continue;

        const tOpt = clamp(-halfB / A, tMin, tMax);
        if (Math.abs(tOpt) > 1e-3) {
          x[i] = clamp(x[i] + tOpt, ei.min, ei.max);
          x[j] = clamp(x[j] - tOpt * ratio, ej.min, ej.max);
          if (Math.abs(tOpt) > maxMove) maxMove = Math.abs(tOpt);
        }
      }
    }

    if (maxMove < 0.02) break;
  }

  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const rounded =
      e.food.unit === 'portion'
        ? Math.round(x[i] * 2) / 2
        : Math.round(x[i]);
    e.item.quantity = clamp(rounded, e.min, e.max);
  }

  const evalLoss = () => {
    const m = calculateMealPlanMacros(
      plan,
      foods,
      pmms,
      defaultSupplements,
      allowedFoodIds,
      allowedSupplementIds
    );
    return computeMacroLoss(m, targetKcal, targetProt, targetCarbs, targetFats);
  };

  let bestLoss = evalLoss();
  for (let pass = 0; pass < 8; pass++) {
    let improved = false;

    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const steps = e.food.unit === 'portion' ? [0.5, -0.5] : [3, -3, 1, -1];
      for (const s of steps) {
        const orig = e.item.quantity;
        const cand = clamp(Math.round((orig + s) * 10) / 10, e.min, e.max);
        if (cand === orig) continue;
        e.item.quantity = cand;
        const nextLoss = evalLoss();
        if (nextLoss + 0.01 < bestLoss) {
          bestLoss = nextLoss;
          improved = true;
          break;
        } else {
          e.item.quantity = orig;
        }
      }
    }

    const gramEntries = entries.filter(e => e.food.unit !== 'portion');
    for (let a = 0; a < gramEntries.length; a++) {
      const ea = gramEntries[a];
      if (ea.kPerUnit <= 0) continue;
      for (let b = 0; b < gramEntries.length; b++) {
        if (a === b) continue;
        const eb = gramEntries[b];
        if (eb.kPerUnit <= 0) continue;
        for (const stepA of [2, -2, 1, -1]) {
          const origA = ea.item.quantity;
          const origB = eb.item.quantity;
          const nextA = origA + stepA;
          if (nextA < ea.min || nextA > ea.max) continue;

          const idealB = Math.round(-(stepA * ea.kPerUnit) / eb.kPerUnit);
          for (const dB of [idealB, idealB + 1, idealB - 1]) {
            if (dB === 0) continue;
            const nextB = origB + dB;
            if (nextB < eb.min || nextB > eb.max) continue;
            ea.item.quantity = nextA;
            eb.item.quantity = nextB;
            const nextLoss = evalLoss();
            if (nextLoss + 0.01 < bestLoss) {
              bestLoss = nextLoss;
              improved = true;
              break;
            } else {
              ea.item.quantity = origA;
              eb.item.quantity = origB;
            }
          }
          if (ea.item.quantity !== origA) break;
        }
      }
    }

    if (!improved) break;
  }
}

export function analyzePlanFeasibility(
  plan: MealPlanConfig | null | undefined,
  targetKcal: number,
  targetProt: number,
  targetCarbs: number,
  targetFats: number,
  allowedFoodIds: string[],
  foods: Food[],
  pmms: PrepMyMeal[],
  supplements: Supplement[],
  preferences: any
): PlanFeasibilityReport {
  const { finalKcal, finalProt, finalCarbs, finalFats } = getNormalizedTargets(
    targetKcal,
    targetProt,
    targetCarbs,
    targetFats
  );
  const effSupIds: string[] | undefined = preferences?.allowedSupplementIds;
  const actualRaw = plan
    ? calculateMealPlanMacros(plan, foods, pmms, supplements, allowedFoodIds, effSupIds)
    : { kcal: 0, protein: 0, carbs: 0, fat: 0 };

  const actual = {
    kcal: Math.round(actualRaw.kcal),
    protein: Math.round(actualRaw.protein),
    carbs: Math.round(actualRaw.carbs),
    fat: Math.round(actualRaw.fat)
  };
  const targets = {
    kcal: finalKcal,
    protein: finalProt,
    carbs: finalCarbs,
    fat: finalFats
  };
  const deltas = {
    kcal: actual.kcal - targets.kcal,
    protein: actual.protein - targets.protein,
    carbs: actual.carbs - targets.carbs,
    fat: actual.fat - targets.fat
  };

  const clientExclusions: string[] = [
    ...(preferences?.dietaryExclusions || []),
    ...(preferences?.intolerances || []),
    ...(preferences?.dietaryRestriction ? [preferences.dietaryRestriction] : [])
  ];

  const authorizedFoods = (allowedFoodIds || [])
    .map(id => findFoodById(id, foods))
    .filter((f): f is Food => Boolean(f && f.family !== 'Compléments' && !isFoodExcluded(f, clientExclusions).excluded));

  const authorizedCanonicalKeys = new Set(authorizedFoods.map(f => getFoodCanonicalIdentity(f).canonicalKey));

  const buildFoodOptions = (candidateIds: string[], macroFormatter: (f: Food) => string): PlanBlockerOption[] => {
    const opts: PlanBlockerOption[] = [];
    for (const id of candidateIds) {
      const f = genericFoodsDB.find(x => x.id === id);
      if (!f) continue;
      if (isFoodExcluded(f, clientExclusions).excluded) continue;
      const cKey = getFoodCanonicalIdentity(f).canonicalKey;
      if ((allowedFoodIds || []).includes(id) || authorizedCanonicalKeys.has(cKey)) continue;
      opts.push({
        id: `add_${id}`,
        label: f.name,
        meta: macroFormatter(f),
        actionType: 'add_food',
        foodId: id
      });
    }
    return opts;
  };

  const pmmDist: 'midi_soir' | 'midi_only' | 'soir_only' =
    preferences?.pmmDistribution || plan?.pmmDistribution || 'midi_soir';
  const hasPmm = Boolean(plan?.prepMyMealId && plan.prepMyMealId !== 'sans_pmm');
  const hasPmmAtLunch = hasPmm && (pmmDist === 'midi_soir' || pmmDist === 'midi_only');
  const hasPmmAtDinner = hasPmm && (pmmDist === 'midi_soir' || pmmDist === 'soir_only');
  const hasFreeLunch = !hasPmmAtLunch;
  const hasFreeDinner = !hasPmmAtDinner;

  const textures: string[] = preferences?.mealTextures || [];
  const rawBreakfastPref: string | undefined = preferences?.breakfastPreference;
  const breakfastPref: 'salé' | 'sucré' | 'aucun' =
    rawBreakfastPref === 'aucun'
      ? 'aucun'
      : rawBreakfastPref === 'salé' || (rawBreakfastPref !== 'sucré' && textures.includes('Petit-déjeuner salé') && !textures.includes('Petit-déjeuner sucré'))
      ? 'salé'
      : 'sucré';

  const wantsDessert = preferences?.dessertPreference === 'oui';
  const dessertMeals: ('Midi' | 'Soir')[] = preferences?.dessertMeals || [];

  const reasons: string[] = [];
  const blockers: PlanBlocker[] = [];
  const suggestions: PlanCorrectionSuggestion[] = [];
  const addedSuggestionIds = new Set<string>();
  const addSuggestion = (s: PlanCorrectionSuggestion) => {
    if (!addedSuggestionIds.has(s.id)) {
      addedSuggestionIds.add(s.id);
      suggestions.push(s);
    }
  };

  // --- A. CULINARY SANITY CHECKS (only flag genuine culinary mix-ups or unbuildable structure) ---
  let isCulinaryCoherent = true;

  const hasSavoryProtPool = authorizedFoods.some(f => classifyFoodRoles(f).isSavoryMeatFishProt);
  const hasBreakfastContent =
    breakfastPref === 'aucun' ||
    authorizedFoods.some(
      f =>
        classifyFoodRoles(f).isDairyProt ||
        classifyFoodRoles(f).isEgg ||
        classifyFoodRoles(f).isBreakfastGrain ||
        classifyFoodRoles(f).isBreadOrWrap ||
        classifyFoodRoles(f).isFruit
    );

  // Per-meal sanity check: strictly forbid mixing sweet breakfast grains/fruits into savory main courses
  if (plan?.customMeals) {
    for (const meal of plan.customMeals) {
      const mName = (meal.name || '').toLowerCase();
      const isPmmMeal = Boolean(meal.pmms && meal.pmms.length > 0);
      const isSavoryMain =
        !isPmmMeal &&
        !mName.includes('matin') &&
        !mName.includes('petit') &&
        !mName.includes('collation') &&
        (mName.includes('midi') || mName.includes('soir') || mName.includes('déjeuner') || mName.includes('dîner'));
      if (!isSavoryMain) continue;

      const items = (meal.items || [])
        .filter(it => it.quantity > 0)
        .map(it => ({ it, f: findFoodById(it.foodId, foods) }))
        .filter((x): x is { it: MealItem; f: Food } => Boolean(x.f));

      const mealKindLabel = mName.includes('midi') ? 'Midi' : 'Soir';
      const allowsFruitDessert = wantsDessert && dessertMeals.includes(mealKindLabel);

      const rogueSweet = items.find(x => {
        const r = classifyFoodRoles(x.f);
        if (r.isBreakfastGrain || r.isSnackFat) return true;
        if (r.isFruit && !allowsFruitDessert) return true;
        return false;
      });

      if (rogueSweet) {
        isCulinaryCoherent = false;
        reasons.push(`Association incohérente détectée dans ${meal.name} (${rogueSweet.f.name} avec un plat salé).`);
      }
    }
  }

  // --- B. MACRO TARGET COMPLIANCE ---
  const hasMealsWithContent = Boolean(
    plan?.customMeals?.some(m => (m.items && m.items.length > 0) || (m.pmms && m.pmms.length > 0))
  );

  const kcalTol = Math.max(30, Math.round(targets.kcal * 0.015));
  const kcalOk = Math.abs(deltas.kcal) <= kcalTol;
  const protOk = Math.abs(deltas.protein) <= 5;
  const carbsOk = Math.abs(deltas.carbs) <= 8;
  const fatOk = Math.abs(deltas.fat) <= 4;

  const isMacrosBalanced = hasMealsWithContent && kcalOk && protOk && carbsOk && fatOk;
  const isBalanced = isCulinaryCoherent && isMacrosBalanced;

  // --- C. SINGLE ACTIONABLE CORRECTION CARD ---
  // Never stack multiple validation steps. Propose AT MOST ONE single focused correction to finalize the plan.
  if (!isBalanced) {
    if (authorizedFoods.length === 0 && !hasPmm) {
      reasons.push('Aucun aliment ni plat Prep My Meal n\'est sélectionné dans Nutrition > Générateur.');
      const opts = buildFoodOptions(
        ['gen_flocons_avoine', 'gen_skyr_nature', 'gen_blanc_poulet_cuit', 'gen_riz_basmati_cuit', 'gen_huile_olive_vierge'],
        f => `${f.kcal} kcal / 100g`
      );
      if (opts.length > 0) {
        blockers.push({
          id: 'empty_selection',
          severity: 'error',
          category: 'culinary',
          title: 'Ajoutez un premier aliment de base',
          explanation: 'Sélectionnez un aliment pour démarrer l\'équilibrage automatique du plan :',
          options: opts
        });
      }
    } else if ((hasFreeLunch || hasFreeDinner) && !hasSavoryProtPool && deltas.protein < -5) {
      const targetLabel = hasFreeLunch && hasFreeDinner ? 'le Midi et le Soir' : hasFreeLunch ? 'le Midi' : 'le Soir';
      const opts = buildFoodOptions(
        ['gen_blanc_poulet_cuit', 'gen_blanc_dinde_cuit', 'gen_thon_naturel_egoutte', 'gen_steak_hache_5_cuit', 'gen_cabillaud_cuit', 'gen_saumon_pave_cuit', 'gen_tofu_nature'],
        f => `${f.protein}g P • ${f.kcal} kcal`
      );
      reasons.push(`Protéines insuffisantes (${actual.protein} g / ${targets.protein} g) : ajoutez une source protéinée pour ${targetLabel}.`);
      if (opts.length > 0) {
        blockers.push({
          id: 'single_missing_protein',
          severity: 'error',
          category: 'macros',
          title: `Protéine manquante pour ${targetLabel} (${deltas.protein} g)`,
          explanation: `Choisissez une source protéinée complémentaire puis validez pour ajuster automatiquement toutes les quantités :`,
          options: opts
        });
      }
    } else if (!hasBreakfastContent && (deltas.kcal < -kcalTol || deltas.carbs < -8 || deltas.protein < -5)) {
      const opts = buildFoodOptions(
        breakfastPref === 'salé'
          ? ['gen_oeuf_entier_cuit', 'gen_pain_complet', 'gen_pain_seigle_complet', 'gen_blanc_dinde_cuit']
          : ['gen_flocons_avoine', 'gen_skyr_nature', 'gen_banane', 'gen_pain_complet'],
        f => `${f.kcal} kcal / 100g`
      );
      reasons.push('Il manque un aliment adapté au petit-déjeuner pour compléter votre journée.');
      if (opts.length > 0) {
        blockers.push({
          id: 'single_missing_breakfast',
          severity: 'error',
          category: 'culinary',
          title: 'Complément petit-déjeuner requis',
          explanation: 'Sélectionnez un aliment pour le matin puis validez afin d\'équilibrer le plan :',
          options: opts
        });
      }
    } else {
      // Compute exact macros contributed solely by the fixed Prep My Meal portions
      let pmmKcal = 0;
      let pmmProt = 0;
      let pmmCarbs = 0;
      let pmmFat = 0;
      if (hasPmm && plan?.customMeals) {
        for (const m of plan.customMeals) {
          for (const pItem of m.pmms || []) {
            const pObj = pmms.find(p => p.id === pItem.id);
            if (pObj) {
              const ratio = (pItem.quantity || 500) / 1000;
              pmmKcal += (pObj.kcal || 0) * ratio;
              pmmProt += (pObj.protein || 0) * ratio;
              pmmCarbs += (pObj.carbs || 0) * ratio;
              pmmFat += (pObj.fat || 0) * ratio;
            }
          }
        }
      }

      // Only blame Prep My Meal when the fixed PMM trays BY THEMSELVES exceed daily targets or leave <250 kcal of headroom!
      const pmmAloneExceedsTargets =
        hasPmm &&
        (pmmKcal > targets.kcal + kcalTol ||
          pmmProt > targets.protein + 5 ||
          pmmCarbs > targets.carbs + 8 ||
          pmmFat > targets.fat + 4);
      const pmmLeavesVeryLittleMargin = hasPmm && (targets.kcal - pmmKcal < 250);

      // Pick the single largest remaining macro deficit and offer multiple food choices for it
      const fatDeficitScore = deltas.fat < -4 ? Math.abs(deltas.fat) * 9 : 0;
      const carbDeficitScore = deltas.carbs < -8 ? Math.abs(deltas.carbs) * 4 : 0;
      const protDeficitScore = deltas.protein < -5 ? Math.abs(deltas.protein) * 4 : 0;

      const rawSnacksCount = preferences?.snacksCount ?? preferences?.snackCount;
      const zeroSnacks = rawSnacksCount !== undefined && Number(rawSnacksCount) === 0;

      if (pmmAloneExceedsTargets) {
        if (preferences?.pmmSavorySides === 'oui') {
          reasons.push(`Les accompagnements sur Prep My Meal font dépasser vos objectifs (${actual.kcal} kcal / ${targets.kcal} kcal).`);
          blockers.push({
            id: 'single_pmm_sides_excess',
            severity: 'warning',
            category: 'pmm',
            title: 'Accompagnements Prep My Meal excédentaires',
            explanation: 'Retirez les accompagnements salés sur Prep My Meal puis validez pour revenir exactement dans vos objectifs :',
            options: [
              {
                id: 'opt_disable_pmm_sides',
                label: 'Retirer les accompagnements salés Prep My Meal',
                actionType: 'disable_pmm_sides'
              }
            ]
          });
        } else if (pmmDist === 'midi_soir') {
          reasons.push(`Les 2 portions fixes Prep My Meal (${Math.round(pmmKcal)} kcal) dépassent à elles seules un objectif journalier (${targets.kcal} kcal).`);
          blockers.push({
            id: 'single_pmm_distribution',
            severity: 'warning',
            category: 'pmm',
            title: 'Ajustement Prep My Meal requis',
            explanation: `Les 2 barquettes fixes dépassent à elles seules l'un de vos objectifs de Général > Profil (${targets.kcal} kcal). Choisissez comment libérer de la marge :`,
            options: [
              {
                id: 'opt_pmm_midi_only',
                label: 'Garder Prep My Meal le Midi uniquement (500 g)',
                meta: 'Libère le dîner',
                actionType: 'switch_pmm_midi_only'
              },
              {
                id: 'opt_pmm_soir_only',
                label: 'Garder Prep My Meal le Soir uniquement (500 g)',
                meta: 'Libère le déjeuner',
                actionType: 'switch_pmm_soir_only'
              },
              {
                id: 'opt_remove_pmm',
                label: 'Composer sans Prep My Meal sur cette journée',
                actionType: 'remove_pmm'
              }
            ]
          });
        } else {
          reasons.push(`Le plat Prep My Meal dépasse la cible (${Math.round(pmmKcal)} kcal / ${targets.kcal} kcal).`);
          blockers.push({
            id: 'single_pmm_remove',
            severity: 'warning',
            category: 'pmm',
            title: 'Plat Prep My Meal trop riche pour cette cible',
            explanation: 'Passez en composition libre pour ajuster les portions au gramme près :',
            options: [
              {
                id: 'opt_remove_pmm',
                label: 'Composer sans Prep My Meal sur cette journée',
                actionType: 'remove_pmm'
              }
            ]
          });
        }
      } else if (hasPmmAtLunch && hasPmmAtDinner && breakfastPref === 'aucun' && zeroSnacks) {
        reasons.push(`Aucun repas libre disponible pour compléter les ${Math.round(targets.kcal - pmmKcal)} kcal restants autour de Prep My Meal.`);
        blockers.push({
          id: 'single_enable_snack',
          severity: 'warning',
          category: 'macros',
          title: 'Collation requise pour compléter la journée',
          explanation: 'Sans petit-déjeuner ni collation, activez une collation quotidienne pour compléter vos macros tout en gardant Prep My Meal Midi & Soir :',
          options: [
            { id: 'opt_enable_snack', label: 'Activer 1 collation quotidienne', meta: 'Conserve Prep My Meal Midi & Soir', actionType: 'enable_snack' }
          ]
        });
      } else if (fatDeficitScore >= carbDeficitScore && fatDeficitScore >= protDeficitScore && fatDeficitScore > 0) {
        reasons.push(`Déficit en lipides (${actual.fat} g au lieu de ${targets.fat} g, soit ${deltas.fat} g).`);
        const fatIds =
          hasFreeLunch || hasFreeDinner
            ? ['gen_huile_olive_vierge', 'gen_amandes_entieres', 'gen_avocat', 'gen_beurre_cacahuete', 'gen_graines_chia']
            : ['gen_amandes_entieres', 'gen_beurre_cacahuete', 'gen_graines_chia', 'gen_chocolat_noir_70', 'gen_oeuf_entier_cuit', 'gen_avocat'];
        const fatOpts = buildFoodOptions(fatIds, f => `${f.fat}g L / 100g`);
        if (fatOpts.length > 0) {
          blockers.push({
            id: 'single_missing_fat',
            severity: 'error',
            category: 'macros',
            title: `Lipides insuffisants (${deltas.fat} g)`,
            explanation: `Choisissez une source de bons lipides ci-dessous puis validez pour équilibrer automatiquement le plan :`,
            options: fatOpts
          });
        } else if (zeroSnacks && hasPmmAtLunch && hasPmmAtDinner) {
          blockers.push({
            id: 'single_enable_snack',
            severity: 'warning',
            category: 'macros',
            title: 'Collation requise pour compléter vos lipides',
            explanation: 'Activez une collation quotidienne pour intégrer vos sources de lipides tout en conservant Prep My Meal Midi & Soir :',
            options: [
              { id: 'opt_enable_snack', label: 'Activer 1 collation quotidienne', meta: 'Conserve Prep My Meal Midi & Soir', actionType: 'enable_snack' }
            ]
          });
        }
      } else if (carbDeficitScore >= protDeficitScore && carbDeficitScore > 0) {
        reasons.push(`Déficit en glucides (${actual.carbs} g au lieu de ${targets.carbs} g, soit ${deltas.carbs} g).`);
        const carbIds =
          hasFreeLunch || hasFreeDinner
            ? ['gen_riz_basmati_cuit', 'gen_pomme_de_terre_vapeur', 'gen_pates_completes_cuit', 'gen_patate_douce_cuite', 'gen_flocons_avoine', 'gen_pain_complet']
            : ['gen_flocons_avoine', 'gen_pain_complet', 'gen_pain_seigle_complet', 'gen_banane', 'gen_galettes_riz', 'gen_compote_pomme_ssa'];
        const carbOpts = buildFoodOptions(carbIds, f => `${f.carbs}g G / 100g`);
        if (carbOpts.length > 0) {
          blockers.push({
            id: 'single_missing_carbs',
            severity: 'error',
            category: 'macros',
            title: `Glucides insuffisants (${deltas.carbs} g)`,
            explanation: `Choisissez une source de glucides ci-dessous puis validez pour équilibrer automatiquement le plan :`,
            options: carbOpts
          });
        } else if (zeroSnacks && hasPmmAtLunch && hasPmmAtDinner) {
          blockers.push({
            id: 'single_enable_snack',
            severity: 'warning',
            category: 'macros',
            title: 'Collation requise pour compléter vos glucides',
            explanation: 'Activez une collation quotidienne pour atteindre vos glucides tout en conservant Prep My Meal Midi & Soir :',
            options: [
              { id: 'opt_enable_snack', label: 'Activer 1 collation quotidienne', meta: 'Conserve Prep My Meal Midi & Soir', actionType: 'enable_snack' }
            ]
          });
        }
      } else if (protDeficitScore > 0) {
        reasons.push(`Déficit en protéines (${actual.protein} g au lieu de ${targets.protein} g, soit ${deltas.protein} g).`);
        const protIds =
          hasFreeLunch || hasFreeDinner
            ? ['gen_blanc_poulet_cuit', 'gen_blanc_dinde_cuit', 'gen_thon_naturel_egoutte', 'gen_cabillaud_cuit', 'gen_skyr_nature', 'gen_blanc_oeuf_cuit', 'gen_tofu_nature']
            : ['gen_skyr_nature', 'gen_fromage_blanc_0', 'gen_blanc_oeuf_cuit', 'gen_oeuf_entier_cuit', 'gen_yaourt_grec'];
        const protOpts = buildFoodOptions(protIds, f => `${f.protein}g P / 100g`);
        if (protOpts.length > 0) {
          blockers.push({
            id: 'single_missing_protein',
            severity: 'error',
            category: 'macros',
            title: `Protéines insuffisantes (${deltas.protein} g)`,
            explanation: `Choisissez une source protéinée ci-dessous puis validez pour équilibrer automatiquement le plan :`,
            options: protOpts
          });
        } else if (zeroSnacks && hasPmmAtLunch && hasPmmAtDinner) {
          blockers.push({
            id: 'single_enable_snack',
            severity: 'warning',
            category: 'macros',
            title: 'Collation requise pour compléter vos protéines',
            explanation: 'Activez une collation quotidienne pour atteindre votre quota de protéines tout en conservant Prep My Meal Midi & Soir :',
            options: [
              { id: 'opt_enable_snack', label: 'Activer 1 collation quotidienne', meta: 'Conserve Prep My Meal Midi & Soir', actionType: 'enable_snack' }
            ]
          });
        }
      } else if (Math.abs(deltas.kcal) > kcalTol) {
        // Pure kcal shortfall or excess with balanced macro ratios
        if (deltas.kcal < -kcalTol) {
          reasons.push(`Apport calorique insuffisant (${actual.kcal} kcal / ${targets.kcal} kcal).`);
          const energyIds =
            hasFreeLunch || hasFreeDinner
              ? ['gen_riz_basmati_cuit', 'gen_huile_olive_vierge', 'gen_avocat', 'gen_amandes_entieres', 'gen_flocons_avoine']
              : ['gen_flocons_avoine', 'gen_amandes_entieres', 'gen_beurre_cacahuete', 'gen_chocolat_noir_70', 'gen_banane'];
          const energyOpts = buildFoodOptions(energyIds, f => `${f.kcal} kcal / 100g`);
          if (energyOpts.length > 0) {
            blockers.push({
              id: 'single_missing_energy',
              severity: 'error',
              category: 'macros',
              title: `Apport calorique insuffisant (${deltas.kcal} kcal)`,
              explanation: 'Choisissez un aliment complémentaire puis validez pour atteindre exactement votre objectif calorique :',
              options: energyOpts
            });
          } else if (zeroSnacks && hasPmmAtLunch && hasPmmAtDinner) {
            blockers.push({
              id: 'single_enable_snack',
              severity: 'warning',
              category: 'macros',
              title: 'Collation requise pour atteindre vos calories',
              explanation: 'Activez une collation quotidienne pour répartir vos calories restantes tout en conservant Prep My Meal Midi & Soir :',
              options: [
                { id: 'opt_enable_snack', label: 'Activer 1 collation quotidienne', meta: 'Conserve Prep My Meal Midi & Soir', actionType: 'enable_snack' }
              ]
            });
          }
        } else {
          reasons.push(`Excédent calorique (${actual.kcal} kcal / ${targets.kcal} kcal).`);
          if (wantsDessert) {
            blockers.push({
              id: 'single_disable_dessert',
              severity: 'warning',
              category: 'macros',
              title: 'Dessert automatique excédentaire',
              explanation: 'Retirez le dessert automatique après repas pour revenir exactement dans la cible calorique :',
              options: [
                { id: 'opt_disable_dessert', label: 'Retirer le dessert automatique', actionType: 'disable_dessert' }
              ]
            });
          } else if (preferences?.pmmSavorySides === 'oui') {
            blockers.push({
              id: 'single_pmm_sides_excess',
              severity: 'warning',
              category: 'pmm',
              title: 'Accompagnements Prep My Meal excédentaires',
              explanation: 'Retirez les accompagnements salés sur Prep My Meal puis validez pour revenir exactement dans vos objectifs :',
              options: [
                { id: 'opt_disable_pmm_sides', label: 'Retirer les accompagnements salés Prep My Meal', actionType: 'disable_pmm_sides' }
              ]
            });
          } else if (hasPmm && pmmDist === 'midi_soir' && pmmLeavesVeryLittleMargin) {
            blockers.push({
              id: 'single_pmm_distribution',
              severity: 'warning',
              category: 'pmm',
              title: 'Ajustement Prep My Meal requis',
              explanation: 'Libérez un repas pour permettre au générateur de réduire les calories à la cible exacte :',
              options: [
                { id: 'opt_pmm_midi_only', label: 'Garder Prep My Meal le Midi uniquement (500 g)', actionType: 'switch_pmm_midi_only' },
                { id: 'opt_pmm_soir_only', label: 'Garder Prep My Meal le Soir uniquement (500 g)', actionType: 'switch_pmm_soir_only' }
              ]
            });
          }
        }
      }

      if (blockers.length === 0) {
        if (hasPmm && pmmDist === 'midi_soir' && (pmmAloneExceedsTargets || pmmLeavesVeryLittleMargin)) {
          blockers.push({
            id: 'single_pmm_fallback',
            severity: 'warning',
            category: 'pmm',
            title: 'Ajustement Prep My Meal requis',
            explanation: 'Les 2 barquettes fixes laissent trop peu de marge pour atteindre exactement vos objectifs. Choisissez un ajustement :',
            options: [
              { id: 'opt_pmm_midi_only_fb', label: 'Garder Prep My Meal le Midi uniquement (500 g)', meta: 'Libère le dîner', actionType: 'switch_pmm_midi_only' },
              { id: 'opt_pmm_soir_only_fb', label: 'Garder Prep My Meal le Soir uniquement (500 g)', meta: 'Libère le déjeuner', actionType: 'switch_pmm_soir_only' },
              { id: 'opt_remove_pmm_fb', label: 'Composer sans Prep My Meal sur cette journée', actionType: 'remove_pmm' }
            ]
          });
        } else if (zeroSnacks && hasPmmAtLunch && hasPmmAtDinner) {
          blockers.push({
            id: 'single_enable_snack',
            severity: 'warning',
            category: 'macros',
            title: 'Collation conseillée pour affiner les macros',
            explanation: 'Activez une collation quotidienne pour équilibrer précisément vos macros tout en gardant Prep My Meal Midi & Soir :',
            options: [
              { id: 'opt_enable_snack', label: 'Activer 1 collation quotidienne', meta: 'Conserve Prep My Meal Midi & Soir', actionType: 'enable_snack' }
            ]
          });
        } else {
          const fallbackIds =
            hasFreeLunch || hasFreeDinner
              ? ['gen_blanc_poulet_cuit', 'gen_riz_basmati_cuit', 'gen_huile_olive_vierge', 'gen_flocons_avoine', 'gen_amandes_entieres', 'gen_skyr_nature']
              : ['gen_skyr_nature', 'gen_blanc_oeuf_cuit', 'gen_amandes_entieres', 'gen_beurre_cacahuete', 'gen_chocolat_noir_70', 'gen_flocons_avoine'];
          const fallbackOpts = buildFoodOptions(fallbackIds, f => `${f.kcal} kcal / 100g`);
          if (fallbackOpts.length > 0) {
            blockers.push({
              id: 'single_fallback_food',
              severity: 'error',
              category: 'macros',
              title: 'Aliment complémentaire requis',
              explanation: 'Sélectionnez un aliment ci-dessous puis validez pour finaliser l\'équilibrage :',
              options: fallbackOpts
            });
          }
        }
      }
    }
  }

  // Guarantee at most 1 single blocker card in every scenario
  const singleBlocker = blockers.slice(0, 1);

  return {
    isBalanced,
    isCulinaryCoherent,
    severity: isBalanced ? 'ok' : 'impossible',
    actual,
    targets,
    deltas,
    reasons,
    blockers: singleBlocker,
    suggestions
  };
}

export function rebalanceMealPlanAroundPin(
  plan: MealPlanConfig,
  pinnedMealIndex: number,
  pinnedItemIndex: number,
  targetKcal: number,
  targetProt: number,
  targetCarbs: number,
  targetFats: number,
  allowedFoodIds: string[],
  foods: Food[],
  pmms: PrepMyMeal[],
  allowedSupplementIds?: string[]
): MealPlanConfig {
  const cloned: MealPlanConfig = {
    ...plan,
    customMeals: (plan.customMeals || []).map(meal => ({
      ...meal,
      items: (meal.items || []).map(item => ({ ...item })),
      pmms: (meal.pmms || []).map(p => ({ ...p }))
    }))
  };

  const { finalKcal, finalProt, finalCarbs, finalFats } = getNormalizedTargets(
    targetKcal,
    targetProt,
    targetCarbs,
    targetFats
  );

  const pinnedSet = new Set<string>([`${pinnedMealIndex}:${pinnedItemIndex}`]);

  optimizePlanItems(
    cloned,
    finalKcal,
    finalProt,
    finalCarbs,
    finalFats,
    foods,
    pmms,
    allowedFoodIds,
    pinnedSet,
    allowedSupplementIds ?? (plan as any).allowedSupplementIds
  );

  return cloned;
}

export interface WeeklyHistoryItem {
  startDate: string;
  endDate: string;
  label: string;
  avgWeight: number | null;
  weighInCount: number;
  evolution: number | null;
  photos: { face?: string; profil?: string; dos?: string } | null;
  waist: number | null;
}

export function getWeeklyWeightHistory(clientTracking: any[]): WeeklyHistoryItem[] {
  const sorted = [...clientTracking].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0) return [];

  const firstDate = new Date(sorted[0].date);
  const day = firstDate.getDay();
  const diff = firstDate.getDate() - day + (day === 0 ? -6 : 1);
  const currentWeekStart = new Date(firstDate);
  currentWeekStart.setDate(diff);

  const today = new Date();
  const weeks: WeeklyHistoryItem[] = [];

  let loopStart = new Date(currentWeekStart);
  let prevAvg: number | null = null;

  while (loopStart <= today) {
    const loopEnd = new Date(loopStart);
    loopEnd.setDate(loopStart.getDate() + 6);

    const startStr = loopStart.toISOString().split('T')[0];
    const endStr = loopEnd.toISOString().split('T')[0];

    const weekTrackings = sorted.filter(t => t.date >= startStr && t.date <= endStr);
    const weighIns = weekTrackings.filter(t => t.weight !== undefined && t.weight > 0);
    const weighInCount = weighIns.length;

    let avgWeight: number | null = null;
    if (weighInCount > 0) {
      avgWeight = Number((weighIns.reduce((sum, t) => sum + t.weight!, 0) / weighInCount).toFixed(1));
    }

    let evolution: number | null = null;
    if (avgWeight !== null && prevAvg !== null) {
      evolution = Number((avgWeight - prevAvg).toFixed(1));
    }

    if (avgWeight !== null) {
      prevAvg = avgWeight;
    }

    const trackingsWithPhotos = weekTrackings.filter(t => t.photos && (t.photos.face || t.photos.profil || t.photos.dos));
    const latestPhotos = trackingsWithPhotos.length > 0 ? trackingsWithPhotos[trackingsWithPhotos.length - 1].photos : null;

    const trackingsWithWaist = weekTrackings.filter(t => t.waist !== undefined && t.waist > 0);
    const latestWaist = trackingsWithWaist.length > 0 ? trackingsWithWaist[trackingsWithWaist.length - 1].waist : null;

    const formatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' });
    const label = `Semaine du ${formatter.format(loopStart)} au ${formatter.format(loopEnd)}`;

    weeks.push({
      startDate: startStr,
      endDate: endStr,
      label,
      avgWeight,
      weighInCount,
      evolution,
      photos: latestPhotos || null,
      waist: latestWaist || null
    });

    loopStart.setDate(loopStart.getDate() + 7);
  }

  return weeks.reverse();
}

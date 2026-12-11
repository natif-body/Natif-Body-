import re

with open('src/lib/calculations.ts', 'r') as f:
    content = f.read()

start_idx = content.find("export function autoBalancePlan(")
if start_idx != -1:
    content = content[:start_idx]

new_autobalance = """export function autoBalancePlan(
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
  const newPlan = { ...basePlan };
  
  const keyMap: Record<string, keyof MealPlanConfig> = {
    'f_whey': 'wheyG', 'f_avoine': 'avoineG', 'f_banane': 'bananeG', 
    'f_pain_seigle': 'painSeigleG', 'f_beurre_cacahuetes': 'beurreCacahuetesG', 
    'f_skyr': 'skyrG', 'f_huile_olive': 'huileOliveG', 'f_fruits_rouges': 'fruitsRougesG',
    'f_soupe': 'soupeMl', 'f_bjorg': 'bjorgMl'
  };

  // 1. Reset scalable items to 0
  const scalableKeys: (keyof MealPlanConfig)[] = ['wheyG', 'avoineG', 'bananeG', 'painSeigleG', 'beurreCacahuetesG', 'skyrG', 'huileOliveG'];
  scalableKeys.forEach(k => (newPlan as any)[k] = 0);
  
  // 2. Set fixed base items if allowed
  newPlan.fruitsRougesG = allowedFoodIds.includes('f_fruits_rouges') ? 150 : 0;
  newPlan.soupeMl = allowedFoodIds.includes('f_soupe') ? 250 : 0;
  newPlan.bjorgMl = allowedFoodIds.includes('f_bjorg') ? 300 : 0;

  // 3. Calculate macros of the base (PMM + Fixed items)
  const baseMacros = calculateMealPlanMacros(newPlan, foods, pmms, [], allowedFoodIds);
  let currentKcal = baseMacros.kcal;
  let currentP = baseMacros.protein;
  let currentC = baseMacros.carbs;
  let currentF = baseMacros.fat;

  // 4. Local fast macro adder
  const addFood = (id: string, amount: number) => {
      const food = foods.find(f => f.id === id);
      if (!food) return;
      const factor = amount / 100;
      currentKcal += food.kcal * factor;
      currentP += food.protein * factor;
      currentC += food.carbs * factor;
      currentF += food.fat * factor;
      (newPlan as any)[keyMap[id]] += amount;
  };

  let protSources = ['f_whey', 'f_skyr'].filter(id => allowedFoodIds.includes(id));
  let carbSources = ['f_avoine', 'f_banane', 'f_pain_seigle'].filter(id => allowedFoodIds.includes(id));
  let fatSources = ['f_huile_olive', 'f_beurre_cacahuetes'].filter(id => allowedFoodIds.includes(id));

  // Sort by preferences
  if (preferences?.mealTypePreference === 'liquid') {
    protSources.sort(a => a === 'f_whey' ? -1 : 1);
  } else if (preferences?.mealTypePreference === 'solid') {
    protSources.sort(a => a === 'f_skyr' ? -1 : 1);
  }

  // Ensure targets are mathematically viable, prioritize kcal
  let pTarget = targetProt || Math.round((targetKcal * 0.3) / 4);
  let cTarget = targetCarbs || Math.round((targetKcal * 0.4) / 4);
  let fTarget = targetFats || Math.round((targetKcal * 0.3) / 9);

  // Auto-correct if user input conflicting macros vs kcal
  const macroKcal = (pTarget * 4) + (cTarget * 4) + (fTarget * 9);
  if (Math.abs(macroKcal - targetKcal) > 50) {
      cTarget = Math.max(0, (targetKcal - (pTarget * 4) - (fTarget * 9)) / 4);
  }

  // 5. Intelligent Dynamic Filler
  let iterations = 0;
  while (currentKcal < targetKcal && iterations < 25000) {
      let missingP = pTarget - currentP;
      let missingC = cTarget - currentC;
      let missingF = fTarget - currentF;

      let needP = missingP > 0 ? missingP * 4 : -999;
      let needC = missingC > 0 ? missingC * 4 : -999;
      let needF = missingF > 0 ? missingF * 9 : -999;

      // If we are over all targets but still need Kcal to hit targetKcal exactly:
      if (needP < 0 && needC < 0 && needF < 0) {
          needP = pTarget * 4;
          needC = cTarget * 4;
          needF = fTarget * 9;
      }

      let added = false;
      if (needC >= needP && needC >= needF && carbSources.length > 0) {
          // Sort to pick carb with lowest protein ratio to minimize overshoot
          carbSources.sort((a,b) => {
              const fA = foods.find(f=>f.id===a);
              const fB = foods.find(f=>f.id===b);
              return ((fA?.protein || 0)/(fA?.carbs || 1)) - ((fB?.protein || 0)/(fB?.carbs || 1));
          });
          addFood(carbSources[0], 1);
          added = true;
      } else if (needF >= needP && needF >= needC && fatSources.length > 0) {
          // Sort to pick fat with lowest protein ratio
          fatSources.sort((a,b) => {
              const fA = foods.find(f=>f.id===a);
              const fB = foods.find(f=>f.id===b);
              return ((fA?.protein || 0)/(fA?.fat || 1)) - ((fB?.protein || 0)/(fB?.fat || 1));
          });
          addFood(fatSources[0], 1);
          added = true;
      } else if (protSources.length > 0) {
          addFood(protSources[0], 1);
          added = true;
      }

      if (!added) {
          if (carbSources.length > 0) addFood(carbSources[0], 1);
          else if (fatSources.length > 0) addFood(fatSources[0], 1);
          else break;
      }

      iterations++;
  }

  return newPlan;
}
"""

with open('src/lib/calculations.ts', 'w') as f:
    f.write(content + new_autobalance)

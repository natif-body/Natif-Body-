import re

with open('src/lib/calculations.ts', 'r') as f:
    content = f.read()

# Remove the old autoBalancePlan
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

  // 4. Local fast macro adder (1g step)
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

  // Ensure targets exist
  const pTarget = targetProt || Math.round((targetKcal * 0.3) / 4);
  const cTarget = targetCarbs || Math.round((targetKcal * 0.4) / 4);
  const fTarget = targetFats || Math.round((targetKcal * 0.3) / 9);

  // 5. Precision 1g Micro-Stepper Algorithm
  let iterations = 0;
  while (iterations < 25000) { // Safety limit
      let madeChange = false;

      // Fill Carbs first (because they bring trace fats and proteins)
      if (currentC < cTarget && carbSources.length > 0) {
          addFood(carbSources[iterations % carbSources.length], 1);
          madeChange = true;
      }

      // Fill Fats second (they bring trace proteins)
      if (currentF < fTarget && fatSources.length > 0) {
          addFood(fatSources[iterations % fatSources.length], 1);
          madeChange = true;
      }

      // Fill Proteins last (purest macro, perfect for exact topping off)
      if (currentP < pTarget && protSources.length > 0) {
          addFood(protSources[iterations % protSources.length], 1);
          madeChange = true;
      }

      // Stop Conditions
      // We stop exactly when macros are reached OR kcal is reached to prevent overshooting
      if (currentKcal >= targetKcal) break; 
      if (currentP >= pTarget && currentC >= cTarget && currentF >= fTarget) break;
      if (!madeChange) break;

      iterations++;
  }

  return newPlan;
}
"""

with open('src/lib/calculations.ts', 'w') as f:
    f.write(content + new_autobalance)


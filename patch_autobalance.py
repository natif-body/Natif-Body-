import re

with open('src/lib/calculations.ts', 'r') as f:
    content = f.read()

autobalance_func = """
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
  const newPlan = { ...basePlan };
  
  // Reset scalable items to 0
  const scalableKeys: (keyof MealPlanConfig)[] = ['wheyG', 'avoineG', 'bananeG', 'painSeigleG', 'beurreCacahuetesG', 'skyrG', 'huileOliveG'];
  scalableKeys.forEach(k => (newPlan as any)[k] = 0);
  
  // Set baselines if allowed
  newPlan.fruitsRougesG = allowedFoodIds.includes('f_fruits_rouges') ? 150 : 0;
  newPlan.soupeMl = allowedFoodIds.includes('f_soupe') ? 250 : 0;
  newPlan.bjorgMl = allowedFoodIds.includes('f_bjorg') ? 300 : 0;
  
  // Handle mealsCount logic? The user mentioned meals count. 
  // For now, we adjust portions. If 2 meals, maybe more quantities, but the targets are absolute per day, so it handles itself.
  
  const getMacros = () => calculateMealPlanMacros(newPlan, foods, pmms, [], allowedFoodIds);
  
  let current = getMacros();
  
  let protSources = ['f_whey', 'f_skyr'].filter(id => allowedFoodIds.includes(id));
  let carbSources = ['f_avoine', 'f_banane', 'f_pain_seigle'].filter(id => allowedFoodIds.includes(id));
  let fatSources = ['f_huile_olive', 'f_beurre_cacahuetes'].filter(id => allowedFoodIds.includes(id));
  
  if (preferences?.mealTypePreference === 'liquid') {
    protSources.sort(a => a === 'f_whey' ? -1 : 1);
  } else if (preferences?.mealTypePreference === 'solid') {
    protSources.sort(a => a === 'f_skyr' ? -1 : 1);
  }

  let iterations = 0;
  const STEP = 5;
  
  // Guard against missing targets
  if (!targetKcal || targetKcal <= 0) return newPlan;
  
  // Fallback targets if missing
  const pTarget = targetProt || Math.round((targetKcal * 0.3) / 4);
  const cTarget = targetCarbs || Math.round((targetKcal * 0.4) / 4);
  const fTarget = targetFats || Math.round((targetKcal * 0.3) / 9);

  while (iterations < 1500) {
    current = getMacros();
    let madeChange = false;
    
    // Add Protein
    if (current.protein < pTarget - 2 && protSources.length > 0) {
      const src = protSources[iterations % protSources.length];
      if (src === 'f_whey') newPlan.wheyG += STEP;
      if (src === 'f_skyr') newPlan.skyrG += STEP;
      madeChange = true;
    }
    
    // Add Carbs
    if (current.carbs < cTarget - 5 && carbSources.length > 0) {
      const src = carbSources[iterations % carbSources.length];
      if (src === 'f_avoine') newPlan.avoineG += STEP;
      if (src === 'f_banane') newPlan.bananeG += STEP;
      if (src === 'f_pain_seigle') newPlan.painSeigleG += STEP;
      madeChange = true;
    }
    
    // Add Fats
    if (current.fat < fTarget - 2 && fatSources.length > 0) {
      const src = fatSources[iterations % fatSources.length];
      if (src === 'f_huile_olive') newPlan.huileOliveG += 2;
      if (src === 'f_beurre_cacahuetes') newPlan.beurreCacahuetesG += 2;
      madeChange = true;
    }
    
    // Total kcal limit breaker
    if (current.kcal > targetKcal + 50) {
       break;
    }
    
    if (current.protein >= pTarget && current.carbs >= cTarget && current.fat >= fTarget) {
      break;
    }
    
    if (!madeChange) break;
    iterations++;
  }
  
  return newPlan;
}
"""

if "export function autoBalancePlan" not in content:
    content = content + autobalance_func
    with open('src/lib/calculations.ts', 'w') as f:
        f.write(content)


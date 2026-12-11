const fs = require('fs');
let code = fs.readFileSync('src/lib/calculations.ts', 'utf8');

// I will completely replace the autoBalancePlan function.
const startIdx = code.indexOf('export function autoBalancePlan');
const endCode = code.substring(0, startIdx);

const newFunction = `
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
  const newPlan = { ...basePlan, isCustom: true, customMeals: [] };
  
  const allowed = allowedFoodIds && allowedFoodIds.length > 0 ? allowedFoodIds : foods.map(f => f.id);
  const usePmm = preferences?.allowedPmmIds && preferences.allowedPmmIds.length > 0;
  
  // Create meal structure based on preferences
  const mealsCount = preferences?.mealsCount || 3;
  const snacksCount = preferences?.snacksCount || 1;
  
  const meals = [];
  if (mealsCount >= 1) meals.push({ name: 'Matin', items: [], pmms: [] });
  if (mealsCount >= 2) meals.push({ name: 'Midi', items: [], pmms: [] });
  for (let i = 0; i < snacksCount; i++) {
    meals.push({ name: \`Collation \${i + 1}\`, items: [], pmms: [] });
  }
  if (mealsCount >= 3) meals.push({ name: 'Soir', items: [], pmms: [] });
  if (mealsCount >= 4) meals.push({ name: 'Dîner 2', items: [], pmms: [] });
  
  // Simple heuristic to distribute macros
  const mealCountTotal = meals.length;
  
  const availableFoods = foods.filter(f => allowed.includes(f.id));
  const availablePmms = pmms.filter(p => usePmm && preferences.allowedPmmIds.includes(p.id));

  // Distribute PMMs if available and requested
  if (usePmm && availablePmms.length > 0) {
    if (meals.find(m => m.name === 'Midi')) {
      const pmm = availablePmms[Math.floor(Math.random() * availablePmms.length)];
      meals.find(m => m.name === 'Midi').pmms.push({ id: pmm.id, quantity: 500 });
    }
    if (meals.find(m => m.name === 'Soir') && availablePmms.length > 1) {
      const pmm = availablePmms[Math.floor(Math.random() * availablePmms.length)];
      meals.find(m => m.name === 'Soir').pmms.push({ id: pmm.id, quantity: 500 });
    }
  }

  // Calculate remaining macros
  let currentP = 0, currentC = 0, currentF = 0, currentKcal = 0;
  meals.forEach(m => {
    m.pmms.forEach(p => {
      const pData = pmms.find(x => x.id === p.id);
      if (pData) {
        const f = p.quantity / 1000;
        currentP += pData.protein * f;
        currentC += pData.carbs * f;
        currentF += pData.fat * f;
        currentKcal += pData.kcal * f;
      }
    });
  });

  const getSource = (macro: string) => {
    return availableFoods.filter(f => f.dominantMacro?.includes(macro) || f.family === 'Protéines' || (macro === 'Glucides' && f.family === 'Féculents et céréales') || (macro === 'Lipides' && f.family === 'Matières grasses'));
  };

  const protSources = availableFoods.filter(f => f.protein > 15);
  const carbSources = availableFoods.filter(f => f.carbs > 20);
  const fatSources = availableFoods.filter(f => f.fat > 15);
  const vegSources = availableFoods.filter(f => f.family === 'Légumes');

  // Fill remaining meals with foods
  meals.forEach(m => {
    if (m.pmms.length > 0) return; // Skip if PMM is there

    let mealProtTarget = (targetProt - currentP) / meals.filter(m => m.pmms.length === 0).length;
    let mealCarbTarget = (targetCarbs - currentC) / meals.filter(m => m.pmms.length === 0).length;
    let mealFatTarget = (targetFats - currentF) / meals.filter(m => m.pmms.length === 0).length;

    // Pick 1 Prot, 1 Carb, 1 Fat, 1 Veg
    const pFood = protSources[Math.floor(Math.random() * protSources.length)] || availableFoods[0];
    const cFood = carbSources[Math.floor(Math.random() * carbSources.length)];
    const fFood = fatSources[Math.floor(Math.random() * fatSources.length)];
    const vFood = vegSources[Math.floor(Math.random() * vegSources.length)];

    if (pFood && mealProtTarget > 0) m.items.push({ foodId: pFood.id, quantity: Math.round((mealProtTarget / pFood.protein) * (pFood.unit === 'portion' ? 1 : 100)) });
    if (cFood && mealCarbTarget > 0) m.items.push({ foodId: cFood.id, quantity: Math.round((mealCarbTarget / cFood.carbs) * (cFood.unit === 'portion' ? 1 : 100)) });
    if (fFood && mealFatTarget > 0) m.items.push({ foodId: fFood.id, quantity: Math.round((mealFatTarget / fFood.fat) * (fFood.unit === 'portion' ? 1 : 100)) });
    if (vFood) m.items.push({ foodId: vFood.id, quantity: 150 });
  });

  newPlan.customMeals = meals;
  return newPlan;
}
`;

fs.writeFileSync('src/lib/calculations.ts', endCode + newFunction);

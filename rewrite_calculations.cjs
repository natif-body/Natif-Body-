const fs = require('fs');

let code = fs.readFileSync('src/lib/calculations.ts', 'utf8');

const importStatement = `import { recipesDB } from '../data/recipes';\n`;
if (!code.includes('import { recipesDB }')) {
    code = importStatement + code;
}

const autoBalanceRegex = /export function autoBalancePlan.*?return newPlan;\n}/s;

const newAutoBalance = `export function autoBalancePlan(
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
  
  // Settings check
  const cookingDesire = preferences?.cookingDesire || 'simple';
  const cookingMeals = preferences?.cookingMeals || ['Tous'];
  const equip = preferences?.kitchenEquipment || ['Four', 'Plaques de cuisson', 'Micro-ondes'];

  // Create meal structure based on preferences
  let desiredMeals = preferences?.desiredMeals || ['petit_dejeuner', 'dejeuner', 'diner'];
  const snacksCount = preferences?.snacksCount || 1;
  
  const meals: { name: string; items: {foodId: string, quantity: number}[]; pmms: {id: string, quantity: number}[]; recipeId?: string }[] = [];
  if (desiredMeals.includes('petit_dejeuner')) meals.push({ name: 'Matin', items: [], pmms: [] });
  if (desiredMeals.includes('dejeuner')) meals.push({ name: 'Midi', items: [], pmms: [] });
  for (let i = 0; i < snacksCount; i++) {
    meals.push({ name: \`Collation \${i + 1}\`, items: [], pmms: [] });
  }
  if (desiredMeals.includes('diner')) meals.push({ name: 'Soir', items: [], pmms: [] });
  
  const availableFoods = foods.filter(f => allowed.includes(f.id));
  const availablePmms = pmms.filter(p => usePmm && preferences.allowedPmmIds.includes(p.id));

  // Distribute PMMs if available and requested
  if (usePmm && availablePmms.length > 0) {
    if (meals.find(m => m.name === 'Midi')) {
      const pmm = availablePmms[Math.floor(Math.random() * availablePmms.length)];
      meals.find(m => m.name === 'Midi')!.pmms.push({ id: pmm.id, quantity: 500 });
    }
    if (meals.find(m => m.name === 'Soir') && availablePmms.length > 1) {
      const pmm = availablePmms[Math.floor(Math.random() * availablePmms.length)];
      meals.find(m => m.name === 'Soir')!.pmms.push({ id: pmm.id, quantity: 500 });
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

  const getSource = (macro: string) => availableFoods.filter(f => f.dominantMacro?.includes(macro));
  const protSources = availableFoods.filter(f => f.protein > 15);
  const carbSources = availableFoods.filter(f => f.carbs > 20);
  const fatSources = availableFoods.filter(f => f.fat > 15);
  const vegSources = availableFoods.filter(f => f.family === 'Légumes');

  const emptyMeals = meals.filter(m => m.pmms.length === 0);

  emptyMeals.forEach(m => {
    let mealProtTarget = (targetProt - currentP) / Math.max(1, emptyMeals.length);
    let mealCarbTarget = (targetCarbs - currentC) / Math.max(1, emptyMeals.length);
    let mealFatTarget = (targetFats - currentF) / Math.max(1, emptyMeals.length);

    // Should we cook this meal?
    const cookThisMeal = cookingDesire !== 'non' && (cookingMeals.includes('Tous') || cookingMeals.includes(m.name.split(' ')[0]));

    let recipeApplied = false;

    if (cookThisMeal) {
      // Find eligible recipes
      const validRecipes = recipesDB.filter(r => {
        if (!r.meals.includes(m.name.split(' ')[0] as any)) return false;
        
        // Equipment check
        if (r.equipment.some(e => e !== 'Aucun' && !equip.includes(e))) return false;

        // Ingredient check
        const canMake = r.ingredients.every(ing => {
            if (ing.optional) return true;
            return allowed.includes(ing.foodId);
        });
        return canMake;
      });

      if (validRecipes.length > 0) {
        const selected = validRecipes[Math.floor(Math.random() * validRecipes.length)];
        m.recipeId = selected.id;
        
        selected.ingredients.forEach(ing => {
           if (!allowed.includes(ing.foodId)) return;
           
           const fFood = foods.find(f => f.id === ing.foodId);
           if (!fFood) return;

           let qty = 0;
           if (ing.role === 'protein' && mealProtTarget > 0) {
             qty = (mealProtTarget / fFood.protein) * (fFood.unit === 'portion' ? 1 : 100);
             mealProtTarget = 0; // consumed
           } else if (ing.role === 'carb' && mealCarbTarget > 0) {
             qty = (mealCarbTarget / fFood.carbs) * (fFood.unit === 'portion' ? 1 : 100);
             mealCarbTarget = 0;
           } else if (ing.role === 'fat' && mealFatTarget > 0) {
             qty = (mealFatTarget / fFood.fat) * (fFood.unit === 'portion' ? 1 : 100);
             mealFatTarget = 0;
           } else if (ing.role === 'veg') {
             qty = 150;
           } else if (ing.role === 'base') {
             qty = 100;
           }

           if (qty > 0) {
               m.items.push({ foodId: ing.foodId, quantity: Math.round(qty) });
           } else if (!ing.optional) {
               // still need a minimal quantity for recipe integrity
               m.items.push({ foodId: ing.foodId, quantity: fFood.unit === 'portion' ? 1 : 30 });
           }
        });
        recipeApplied = true;
      }
    }

    if (!recipeApplied) {
      // Simple, logical fallback without cooking
      let pFood, cFood, fFood, vFood;
      
      if (m.name === 'Matin' || m.name.startsWith('Collation')) {
        // Breakfast/Snack logic (e.g. skyr + fruit)
        pFood = protSources.find(f => f.name.toLowerCase().includes('skyr') || f.name.toLowerCase().includes('fromage blanc')) || protSources[0];
        cFood = carbSources.find(f => f.family === 'Fruits' || f.family === 'Fruits de mer' /* well... */) || carbSources.find(f => f.family === 'Fruits');
        fFood = fatSources.find(f => f.family === 'Oléagineux et graines') || fatSources[0];
        
        if (pFood) m.items.push({ foodId: pFood.id, quantity: Math.round((mealProtTarget / pFood.protein) * 100) || 150 });
        if (cFood) m.items.push({ foodId: cFood.id, quantity: Math.round((mealCarbTarget / cFood.carbs) * 100) || 100 });
        if (fFood && mealFatTarget > 5) m.items.push({ foodId: fFood.id, quantity: Math.round((mealFatTarget / fFood.fat) * 100) || 15 });
      } else {
        // Lunch/Dinner logic
        pFood = protSources[Math.floor(Math.random() * protSources.length)] || availableFoods[0];
        cFood = carbSources[Math.floor(Math.random() * carbSources.length)];
        vFood = vegSources[Math.floor(Math.random() * vegSources.length)];
        fFood = fatSources.find(f => f.name.toLowerCase().includes('huile')) || fatSources[0];

        // Never present oil or condiments alone if not cooking
        if (cookingDesire === 'non' && fFood && fFood.name.toLowerCase().includes('huile')) {
           fFood = fatSources.find(f => f.name.toLowerCase().includes('avocat') || f.name.toLowerCase().includes('amande'));
        }

        if (pFood && mealProtTarget > 0) m.items.push({ foodId: pFood.id, quantity: Math.round((mealProtTarget / pFood.protein) * (pFood.unit === 'portion' ? 1 : 100)) || 150 });
        if (cFood && mealCarbTarget > 0) m.items.push({ foodId: cFood.id, quantity: Math.round((mealCarbTarget / cFood.carbs) * (cFood.unit === 'portion' ? 1 : 100)) || 100 });
        if (vFood) m.items.push({ foodId: vFood.id, quantity: 150 });
        if (fFood && mealFatTarget > 5) m.items.push({ foodId: fFood.id, quantity: Math.round((mealFatTarget / fFood.fat) * (fFood.unit === 'portion' ? 1 : 100)) || 10 });
      }
    }
  });

  newPlan.customMeals = meals;
  return newPlan;
}`;

code = code.replace(autoBalanceRegex, newAutoBalance);

fs.writeFileSync('src/lib/calculations.ts', code);

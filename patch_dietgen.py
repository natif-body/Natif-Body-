import re

with open('src/components/DietGenerator.tsx', 'r') as f:
    content = f.read()

# Make sure autoBalancePlan is imported
if "autoBalancePlan" not in content:
    content = content.replace("} from '../store/AppContext';", ", autoBalancePlan } from '../lib/calculations';\nimport { useAppContext } from '../store/AppContext';")

old_gen = """  const generateDiet = () => {
    // Generate a custom diet using the selected items
    // This is a heuristic heuristic: 
    // We aim for targetProt and targetKcal using the selected foods.
    // We will just do a simple allocation for demo purposes.
    
    let currentKcal = 0;
    let currentProt = 0;
    
    // We will distribute across 3 meals.
    const customMeals = [
      { name: 'Matin', items: [] as any[], pmms: [] as any[] },
      { name: 'Midi', items: [] as any[], pmms: [] as any[] },
      { name: 'Soir', items: [] as any[], pmms: [] as any[] }
    ];

    let pmmIndex = 0;
    let foodIndex = 0;

    // Distribute PMMS if selected
    if (selectedPmms.length > 0) {
       // Put one PMM in Midi, one in Soir
       if (selectedPmms.length >= 1) {
         customMeals[1].pmms.push({ id: selectedPmms[0], quantity: 500 });
       }
       if (selectedPmms.length >= 2) {
         customMeals[2].pmms.push({ id: selectedPmms[1], quantity: 500 });
       } else if (selectedPmms.length === 1) {
         customMeals[2].pmms.push({ id: selectedPmms[0], quantity: 500 });
       }
    }

    // Distribute Foods if selected
    if (selectedFoods.length > 0) {
       // Matin gets first few
       customMeals[0].items.push({ foodId: selectedFoods[0], quantity: 100 });
       if (selectedFoods.length > 1) {
         customMeals[0].items.push({ foodId: selectedFoods[1], quantity: 150 });
       }
       if (selectedFoods.length > 2) {
         customMeals[1].items.push({ foodId: selectedFoods[2], quantity: 100 });
         customMeals[2].items.push({ foodId: selectedFoods[2], quantity: 100 });
       }
       if (selectedFoods.length > 3) {
         customMeals[2].items.push({ foodId: selectedFoods[3], quantity: 100 });
       }
    }

    const newPlan: MealPlanConfig = {
      id: `mp_${uuidv4()}`,
      dayType: 'Training',
      prepMyMealId: selectedPmms[0] || '', // Fallback for legacy
      wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0, painSeigleG: 0,
      beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0, huileOliveG: 0, omega3Dose: 0,
      isCustom: true,
      customMeals
    };

    updateMealPlan(mealPlans[0].id, newPlan); // Just update the first one for the demo
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };"""

new_gen = """  const generateDiet = () => {
    // 1. Sauvegarder la nouvelle liste d'aliments dans les paramètres
    updateSettings({ allowedFoodIds: selectedFoods, allowedPmmIds: selectedPmms });

    // 2. Mettre à jour tous les plans alimentaires existants avec les nouveaux paramètres
    mealPlans.forEach(plan => {
      const optimized = autoBalancePlan(
        plan,
        settings.baseKcal,
        settings.proteinTarget,
        settings.carbsTarget || 0,
        settings.fatsTarget || 0,
        selectedFoods, // On passe la nouvelle sélection directement
        foods,
        prepMyMeals,
        settings
      );
      updateMealPlan(plan.id, optimized);
    });

    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };"""

if "updateSettings({ allowedFoodIds: selectedFoods" not in content:
    content = content.replace(old_gen, new_gen)
    
# Change button text
content = content.replace("Générer la Diète", "Enregistrer & Mettre à jour les plans")

with open('src/components/DietGenerator.tsx', 'w') as f:
    f.write(content)

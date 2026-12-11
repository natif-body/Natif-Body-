import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

# Make sure autoBalancePlan is imported
if "autoBalancePlan" not in content:
    content = content.replace("calculateMealPlanMacros } from '../lib/calculations';", "calculateMealPlanMacros, autoBalancePlan } from '../lib/calculations';")

hook_fn = """  const isFoodAllowed = (id: string) => !settings.allowedFoodIds || settings.allowedFoodIds.includes(id);"""

new_hook_fn = """  const isFoodAllowed = (id: string) => !settings.allowedFoodIds || settings.allowedFoodIds.includes(id);
  
  const handlePmmChange = (newPmmId: string) => {
    setSelectedPmmId(newPmmId);
    
    // Find a baseline plan to mutate
    let basePlan = mealPlans.find(m => m.dayType === dayType && m.prepMyMealId === newPmmId) 
                   || mealPlans.find(m => m.dayType === dayType)
                   || currentPlan;
                   
    if (basePlan) {
      // Auto-equilibrate with current targets
      const optimized = autoBalancePlan(
        { ...basePlan, prepMyMealId: newPmmId },
        settings.baseKcal,
        settings.proteinTarget,
        settings.carbsTarget || 0,
        settings.fatsTarget || 0,
        settings.allowedFoodIds || foods.map(f=>f.id),
        foods,
        prepMyMeals,
        settings
      );
      
      // Update in context
      if (mealPlans.find(m => m.id === basePlan.id)) {
        updateMealPlan(basePlan.id, optimized);
      }
    }
  };"""

if "const handlePmmChange" not in content:
    content = content.replace(hook_fn, new_hook_fn)

# Replace setSelectedPmmId(...) with handlePmmChange(...)
content = content.replace("onChange={(e) => setSelectedPmmId(e.target.value)}", "onChange={(e) => handlePmmChange(e.target.value)}")
content = content.replace("onChange={(e) => setSelectedPmmId(e.target.checked ? 'sans_pmm' : (prepMyMeals[0]?.id || ''))}", "onChange={(e) => handlePmmChange(e.target.checked ? 'sans_pmm' : (prepMyMeals[0]?.id || ''))}")

with open('src/pages/PlanDuJour.tsx', 'w') as f:
    f.write(content)

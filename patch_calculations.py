import re

with open('src/lib/calculations.ts', 'r') as f:
    content = f.read()

old_sig = """export function calculateMealPlanMacros(
  plan: MealPlanConfig, 
  foods: Food[], 
  prepMyMeals: PrepMyMeal[],
  supplements: Supplement[]
) {"""

new_sig = """export function calculateMealPlanMacros(
  plan: MealPlanConfig, 
  foods: Food[], 
  prepMyMeals: PrepMyMeal[],
  supplements: Supplement[],
  allowedFoodIds?: string[]
) {"""

content = content.replace(old_sig, new_sig)

old_add = """  const addMacros = (fId: string, quantity: number, isMlOrG: boolean) => {
    const food = foods.find(f => f.id === fId);
    if (!food) return;"""

new_add = """  const addMacros = (fId: string, quantity: number, isMlOrG: boolean) => {
    if (allowedFoodIds && !allowedFoodIds.includes(fId)) return;
    const food = foods.find(f => f.id === fId);
    if (!food) return;"""

content = content.replace(old_add, new_add)

with open('src/lib/calculations.ts', 'w') as f:
    f.write(content)

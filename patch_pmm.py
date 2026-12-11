import re

with open('src/data/defaultData.ts', 'r') as f:
    content = f.read()

old_array = """export const defaultPrepMyMeals: PrepMyMeal[] = [
  { id: 'pmm_bowl_thai', name: 'Bowl Thaï poulet', kcal: 660, protein: 100, carbs: 25, fat: 13, ranking: 'excellent sèche' },
  { id: 'pmm_poulet_riz', name: 'Poulet riz brocoli', kcal: 910, protein: 83, carbs: 118, fat: 9, ranking: 'excellent' },
  { id: 'pmm_fajita', name: 'Fajita Bowl poulet', kcal: 1100, protein: 109, carbs: 115, fat: 21, ranking: 'excellent' },
  { id: 'pmm_pasta_saumon', name: 'Protein Pasta saumon', kcal: 1130, protein: 94, carbs: 146, fat: 15, ranking: 'excellent training' },
  { id: 'pmm_noodles', name: 'Noodles Asian Style', kcal: 1020, protein: 96, carbs: 96, fat: 25, ranking: 'très bon' },
  { id: 'pmm_paella', name: 'Paella poulet', kcal: 980, protein: 80, carbs: 90, fat: 29, ranking: 'très bon' },
];"""

new_array = """export const defaultPrepMyMeals: PrepMyMeal[] = [
  { id: 'pmm_1', name: 'Saumon & pâtes protéinées à la crème (XL, 2 Portions)', kcal: 1138, protein: 94, carbs: 146, fat: 15, ranking: 'XL' },
  { id: 'pmm_2', name: 'Bolognaise Vegan (XL, 2 Portions)', kcal: 1104, protein: 82, carbs: 150, fat: 14, ranking: 'XL' },
  { id: 'pmm_3', name: 'Butter Chicken (XL, 2 Portions)', kcal: 1250, protein: 90, carbs: 132, fat: 38, ranking: 'XL' },
  { id: 'pmm_4', name: 'Pâtes protéinées à la bolognaise (XL, 2 Portions)', kcal: 1260, protein: 86, carbs: 150, fat: 32, ranking: 'XL' },
  { id: 'pmm_5', name: 'Fajita Bowl (XL, 2 Portions)', kcal: 1100, protein: 109, carbs: 115, fat: 21, ranking: 'XL' },
  { id: 'pmm_6', name: 'Wok de nouilles sautées sauce cacahuètes (XL, 2 Portions)', kcal: 1180, protein: 87, carbs: 130, fat: 34, ranking: 'XL' },
  { id: 'pmm_7', name: 'Paëlla au poulet (XL, 2 Portions)', kcal: 1120, protein: 80, carbs: 140, fat: 26, ranking: 'XL' },
  { id: 'pmm_8', name: 'Bowl Thaï au poulet (XL, 2 Portions)', kcal: 1150, protein: 100, carbs: 125, fat: 27, ranking: 'XL' },
  { id: 'pmm_9', name: 'Poulet, riz & brocoli (XL, 2 Portions)', kcal: 1050, protein: 83, carbs: 130, fat: 22, ranking: 'XL' },
];"""

if old_array in content:
    content = content.replace(old_array, new_array)
    with open('src/data/defaultData.ts', 'w') as f:
        f.write(content)
    print("Updated successfully")
else:
    print("Could not find the target array block.")

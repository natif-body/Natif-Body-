import re

with open('src/types.ts', 'r') as f:
    content = f.read()

# 1. Add enums before Food
new_enums = """export type FoodFamily = 
  | 'Viandes blanches' | 'Viandes rouges' | 'Poissons maigres' | 'Poissons gras' | 'Fruits de mer' 
  | 'Œufs' | 'Produits laitiers' | 'Féculents et céréales' | 'Légumineuses' | 'Légumes' 
  | 'Fruits' | 'Oléagineux et graines' | 'Matières grasses' | 'Pains et assimilés' 
  | 'Alternatives végétales' | 'Divers' | 'Non classé';

export type DominantMacro = 'Protéines' | 'Glucides' | 'Lipides' | 'Protéines + Lipides' | 'Protéines + Glucides' | 'Mixte' | 'Aucune';

export type ConservationState = 'Frais' | 'Surgelé' | 'Conserve' | 'Sec' | 'Non spécifié';

export interface Food {"""

content = content.replace("export interface Food {", new_enums)

# 2. Add attributes to Food
old_food = """export interface Food {
  id: string;
  name: string;
  kcal: number; // pour 100g ou 100ml ou 1 portion
  protein: number;
  carbs: number;
  fat: number;
  unit: '100g' | '100ml' | 'portion';
  portionSize?: number;
}"""

new_food = """export interface Food {
  id: string;
  name: string;
  family?: FoodFamily;
  dominantMacro?: DominantMacro;
  conservation?: ConservationState;
  kcal: number; // pour 100g ou 100ml ou 1 portion
  protein: number;
  carbs: number;
  fat: number;
  unit: '100g' | '100ml' | 'portion' | string;
  portionSize?: number;
}"""

content = content.replace(old_food, new_food)

with open('src/types.ts', 'w') as f:
    f.write(content)

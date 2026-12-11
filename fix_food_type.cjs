const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

const oldFoodType = `export interface Food {
  id: string;
  name: string;
  family?: FoodFamily;
  dominantMacro?: DominantMacro;
  conservation?: ConservationState;
  foodType?: 'generic' | 'custom';
  kcal: number; // pour 100g ou 100ml ou 1 portion
  protein: number;
  carbs: number;
  fat: number;
  unit: '100g' | '100ml' | 'portion' | string;
  portionSize?: number;
}`;

const newFoodType = `export interface Food {
  id: string;
  name: string;
  searchName?: string;
  barcode?: string;
  brand?: string;
  subBrand?: string;
  shop?: string;
  family?: FoodFamily;
  subFamily?: string;
  dominantMacro?: DominantMacro;
  conservation?: ConservationState;
  foodType?: 'generic' | 'custom';
  kcal: number; // pour 100g ou 100ml ou 1 portion
  protein: number;
  carbs: number;
  sugar?: number;
  fat: number;
  saturatedFat?: number;
  fiber?: number;
  salt?: number;
  sodium?: number;
  unit: '100g' | '100ml' | 'portion' | string;
  portionSize?: number;
  ingredients?: string;
  allergens?: string[];
  labels?: string[];
  nutriScore?: string;
  reliability?: 'verifie' | 'complet' | 'partiel' | 'a_verifier' | 'communautaire';
  source?: string;
  lastChecked?: string;
  isPrivate?: boolean;
  ownerId?: string;
  country?: string;
  imageUrl?: string;
}`;

code = code.replace(oldFoodType, newFoodType);
fs.writeFileSync('src/types.ts', code);

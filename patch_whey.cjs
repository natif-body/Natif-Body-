const fs = require('fs');

// Patch foodsDB.ts
let foodsDbCode = fs.readFileSync('src/data/foodsDB.ts', 'utf8');
foodsDbCode = foodsDbCode.replace(
  /{\s*"id":\s*"f_whey",\s*"name":\s*"Whey isolate Nutripure",\s*"kcal":\s*370,\s*"protein":\s*90,\s*"carbs":\s*2,\s*"fat":\s*0.5,\s*"unit":\s*"100g",\s*"family":\s*"Produits laitiers"/,
  '{\n    "id": "f_whey",\n    "name": "Whey isolate Nutripure",\n    "kcal": 374,\n    "protein": 94,\n    "carbs": 1.2,\n    "fat": 0.4,\n    "unit": "100g",\n    "family": "Compléments"'
);
fs.writeFileSync('src/data/foodsDB.ts', foodsDbCode);

// Patch defaultData.ts
let defaultDataCode = fs.readFileSync('src/data/defaultData.ts', 'utf8');
defaultDataCode = defaultDataCode.replace(
  /{ id: 'f_whey', name: 'Whey isolate Nutripure', kcal: 383, protein: 94, carbs: 1.5, fat: 0, unit: '100g' }/,
  "{ id: 'f_whey', name: 'Whey isolate Nutripure', kcal: 374, protein: 94, carbs: 1.2, fat: 0.4, unit: '100g', family: 'Compléments' }"
);
fs.writeFileSync('src/data/defaultData.ts', defaultDataCode);

console.log('Patched Whey isolate');

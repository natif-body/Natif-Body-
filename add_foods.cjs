const fs = require('fs');
let code = fs.readFileSync('src/data/foodsDB.ts', 'utf8');

const foodsToAdd = [
  {
    "id": "f_gen_oeuf_entier",
    "name": "Oeuf entier",
    "searchName": "oeuf entier nature",
    "brand": "Générique",
    "shop": "Général",
    "family": "Œufs",
    "foodType": "generic",
    "kcal": 143,
    "protein": 12.5,
    "carbs": 0.7,
    "sugar": 0.7,
    "fat": 9.5,
    "saturatedFat": 3.1,
    "unit": "100g",
    "reliability": "verifie"
  },
  {
    "id": "f_gen_blanc_oeuf",
    "name": "Blanc d'oeuf",
    "searchName": "blanc d oeuf",
    "brand": "Générique",
    "shop": "Général",
    "family": "Œufs",
    "foodType": "generic",
    "kcal": 48,
    "protein": 10.9,
    "carbs": 0.7,
    "sugar": 0.7,
    "fat": 0.2,
    "saturatedFat": 0,
    "unit": "100g",
    "reliability": "verifie"
  },
  {
    "id": "f_gen_beurre_cacahuete",
    "name": "Beurre de cacahuète",
    "searchName": "beurre de cacahuete arachide peanut butter",
    "brand": "Générique",
    "shop": "Général",
    "family": "Oléagineux",
    "foodType": "generic",
    "kcal": 588,
    "protein": 25,
    "carbs": 12,
    "sugar": 6,
    "fat": 50,
    "saturatedFat": 10,
    "unit": "100g",
    "reliability": "verifie"
  }
];

const insertIndex = code.indexOf('export const comprehensiveFoodsDB: Food[] = [') + 'export const comprehensiveFoodsDB: Food[] = ['.length;
const topPart = code.substring(0, insertIndex);
const bottomPart = code.substring(insertIndex);

const newCode = topPart + '\n  ' + foodsToAdd.map(f => JSON.stringify(f)).join(',\n  ') + ',' + bottomPart;

fs.writeFileSync('src/data/foodsDB.ts', newCode);

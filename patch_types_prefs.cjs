const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

const newFields = `
  desiredMeals?: string[];
  tastePreference?: 'salé' | 'sucré' | 'les_deux';
  breakfastPreference?: 'salé' | 'sucré' | 'aucun';
  dessertPreference?: 'oui' | 'parfois' | 'non';
  mealStructure?: 'gros_repas' | 'equilibres' | 'petits_repas';
  favoriteFoods?: string[];
  dislikedFoods?: string[];
`;

code = code.replace(
  "  intolerances?: string[];",
  "  intolerances?: string[];" + newFields
);

fs.writeFileSync('src/types.ts', code);
console.log('Patched types');

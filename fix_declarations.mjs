import fs from 'fs';
let code = fs.readFileSync('src/pages/RepasLibre.tsx', 'utf8');

const insertStr = `
  const allowedFoods = foods.filter(f => !settings.allowedFoodIds || settings.allowedFoodIds.includes(f.id));
  const budgetRestant = (settings.baseKcal || 2000) - (estimatedKcal === '' ? 0 : Number(estimatedKcal));
  `;

code = code.replace("const allowedPmms = prepMyMeals", insertStr + "const allowedPmms = prepMyMeals");

fs.writeFileSync('src/pages/RepasLibre.tsx', code);

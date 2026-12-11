const fs = require('fs');
let code = fs.readFileSync('src/lib/calculations.ts', 'utf8');

const regex = /const getSource = \(macro: string\) => availableFoods\.filter\(f => f\.dominantMacro\?\.includes\(macro\)\);[\s\S]*?emptyMeals\.forEach\(m => \{/g;
// Actually let's just do a string replacement for the parts.

const pickFoodFunction = `
  const favorites = preferences?.favoriteFoods || [];
  
  const pickFood = (sources: Food[]) => {
    if (sources.length === 0) return undefined;
    const favoriteSources = sources.filter(f => favorites.includes(f.id));
    // 80% chance to pick a favorite if available to keep it ultra coherent but allow tiny variety
    if (favoriteSources.length > 0 && Math.random() < 0.8) {
      return favoriteSources[Math.floor(Math.random() * favoriteSources.length)];
    }
    return sources[Math.floor(Math.random() * sources.length)];
  };

  const emptyMeals = meals.filter(m => m.pmms.length === 0);
  emptyMeals.forEach(m => {
`;

code = code.replace(/const emptyMeals = meals\.filter\(m => m\.pmms\.length === 0\);\s*emptyMeals\.forEach\(m => \{/, pickFoodFunction);


const recipeSelection = `
      if (validRecipes.length > 0) {
        // Score recipes based on favorite foods count
        const scoredRecipes = validRecipes.map(r => {
          const favCount = r.ingredients.filter(ing => favorites.includes(ing.foodId)).length;
          return { recipe: r, score: favCount };
        });
        // Sort by score descending
        scoredRecipes.sort((a, b) => b.score - a.score);
        // Take top ones (e.g. highest score)
        const highestScore = scoredRecipes[0].score;
        const topRecipes = scoredRecipes.filter(sr => sr.score === highestScore);
        
        const selected = topRecipes[Math.floor(Math.random() * topRecipes.length)].recipe;
`;

code = code.replace(/if \(validRecipes\.length > 0\) \{\s*const selected = validRecipes\[Math\.floor\(Math\.random\(\) \* validRecipes\.length\)\];/, recipeSelection);


const fallbackLogicOld = `
      if (m.name === 'Matin' || m.name.startsWith('Collation')) {
        // Breakfast/Snack logic (e.g. skyr + fruit)
        pFood = protSources.find(f => f.name.toLowerCase().includes('skyr') || f.name.toLowerCase().includes('fromage blanc')) || protSources[0];
        cFood = carbSources.find(f => f.family === 'Fruits' || f.family === 'Fruits de mer' /* well... */) || carbSources.find(f => f.family === 'Fruits');
        fFood = fatSources.find(f => f.family === 'Oléagineux et graines') || fatSources[0];
        
        if (pFood) m.items.push({ foodId: pFood.id, quantity: Math.round((mealProtTarget / pFood.protein) * 100) || 150 });
        if (cFood) m.items.push({ foodId: cFood.id, quantity: Math.round((mealCarbTarget / cFood.carbs) * 100) || 100 });
        if (fFood && mealFatTarget > 5) m.items.push({ foodId: fFood.id, quantity: Math.round((mealFatTarget / fFood.fat) * 100) || 15 });
      } else {
        // Lunch/Dinner logic
        pFood = protSources[Math.floor(Math.random() * protSources.length)] || availableFoods[0];
        cFood = carbSources[Math.floor(Math.random() * carbSources.length)];
        vFood = vegSources[Math.floor(Math.random() * vegSources.length)];
        fFood = fatSources.find(f => f.name.toLowerCase().includes('huile')) || fatSources[0];

        // Never present oil or condiments alone if not cooking
        if (cookingDesire === 'non' && fFood && fFood.name.toLowerCase().includes('huile')) {
           fFood = fatSources.find(f => f.name.toLowerCase().includes('avocat') || f.name.toLowerCase().includes('amande'));
        }
`;

const fallbackLogicNew = `
      if (m.name === 'Matin' || m.name.startsWith('Collation')) {
        // Breakfast/Snack logic
        const pFavs = protSources.filter(f => favorites.includes(f.id));
        const cFavs = carbSources.filter(f => favorites.includes(f.id) && f.family === 'Fruits');
        const fFavs = fatSources.filter(f => favorites.includes(f.id) && f.family === 'Oléagineux et graines');
        
        pFood = (pFavs.length > 0 && Math.random() < 0.8) ? pFavs[Math.floor(Math.random() * pFavs.length)] : (protSources.find(f => f.name.toLowerCase().includes('skyr') || f.name.toLowerCase().includes('fromage blanc')) || pickFood(protSources));
        cFood = (cFavs.length > 0 && Math.random() < 0.8) ? cFavs[Math.floor(Math.random() * cFavs.length)] : (carbSources.find(f => f.family === 'Fruits') || pickFood(carbSources));
        fFood = (fFavs.length > 0 && Math.random() < 0.8) ? fFavs[Math.floor(Math.random() * fFavs.length)] : (fatSources.find(f => f.family === 'Oléagineux et graines') || pickFood(fatSources));
        
        if (pFood) m.items.push({ foodId: pFood.id, quantity: Math.round((mealProtTarget / pFood.protein) * 100) || 150 });
        if (cFood) m.items.push({ foodId: cFood.id, quantity: Math.round((mealCarbTarget / cFood.carbs) * 100) || 100 });
        if (fFood && mealFatTarget > 5) m.items.push({ foodId: fFood.id, quantity: Math.round((mealFatTarget / fFood.fat) * 100) || 15 });
      } else {
        // Lunch/Dinner logic
        pFood = pickFood(protSources) || availableFoods[0];
        cFood = pickFood(carbSources);
        vFood = pickFood(vegSources);
        fFood = pickFood(fatSources);

        // Never present oil or condiments alone if not cooking
        if (cookingDesire === 'non' && fFood && fFood.name.toLowerCase().includes('huile')) {
           const healthyFats = fatSources.filter(f => f.name.toLowerCase().includes('avocat') || f.name.toLowerCase().includes('amande'));
           fFood = pickFood(healthyFats) || healthyFats[0];
        }
`;

code = code.replace(fallbackLogicOld, fallbackLogicNew);

fs.writeFileSync('src/lib/calculations.ts', code);

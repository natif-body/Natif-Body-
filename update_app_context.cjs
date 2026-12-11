const fs = require('fs');

let content = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

// Import comprehensiveFoodsDB
content = content.replace("import {\n  defaultFoods,", "import { comprehensiveFoodsDB } from '../data/foodsDB';\nimport {\n  defaultFoods,");

// Update initialization to merge local storage with new DB
content = content.replace(
  "foods: parsed.foods?.length ? parsed.foods : defaultFoods,",
  `foods: (function() {
            const loadedFoods = parsed.foods || [];
            const systemIds = new Set(comprehensiveFoodsDB.map(f => f.id));
            const userFoods = loadedFoods.filter((f: any) => !systemIds.has(f.id) && f.id && !f.id.startsWith('f_'));
            return [...comprehensiveFoodsDB, ...userFoods];
          })(),`
);

// Fallback empty state
content = content.replace("foods: defaultFoods,", "foods: comprehensiveFoodsDB,");

fs.writeFileSync('src/store/AppContext.tsx', content);
console.log('Done');

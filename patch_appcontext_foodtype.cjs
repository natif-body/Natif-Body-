const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

code = code.replace(
  /return \[\.\.\.comprehensiveFoodsDB, \.\.\.userFoods\];/,
  `const allFoods = [...comprehensiveFoodsDB, ...userFoods];
            return allFoods.map(f => {
              if (f.foodType) return f;
              const customKeywords = ['auchan', 'carrefour', 'alpro', 'nutripure', 'prep my meal', 'bjorg', 'isolate', 'creapure', 'epax'];
              const lowerName = f.name.toLowerCase();
              const isCustom = customKeywords.some(keyword => lowerName.includes(keyword));
              return { ...f, foodType: isCustom ? 'custom' : 'generic' };
            });`
);

fs.writeFileSync('src/store/AppContext.tsx', code);
console.log('Patched AppContext to set foodType');

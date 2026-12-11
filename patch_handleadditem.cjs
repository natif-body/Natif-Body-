const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  /addSupplement\(\{\s*id: `sup_\$\{uuidv4\(\)\}`,[\s\S]*?active: true\s*\}\);/,
  `addSupplement({\n        id: \`sup_\${uuidv4()}\`,\n        name: newItem.name,\n        kcal: newItem.kcal,\n        protein: newItem.protein,\n        carbs: newItem.carbs,\n        fat: newItem.fat,\n        dose: newItem.unit,\n        active: true\n      });`
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched handleAddItem for supplements');

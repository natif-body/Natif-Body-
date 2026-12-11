const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  "unit: f.unit || '100g'",
  "unit: f.unit || '100g',\n                    family: f.family || 'Divers',\n                    dominantMacro: f.dominantMacro || 'Mixte',\n                    conservation: f.conservation || 'Sec'"
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched audio add');

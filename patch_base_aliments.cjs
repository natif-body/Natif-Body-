const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  /const filteredFoods = foods\.filter\(f => {/,
  `const filteredFoods = foods.filter(f => {\n    if (f.family === 'Compléments') return false;`
);

// We should also remove 'Compléments' from the family filter dropdown if it's there
code = code.replace(
  /<option value="Compléments">Compléments<\/option>/g,
  ''
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched BaseAliments to hide Compléments from Aliments list');

const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  /const \[familyFilter, setFamilyFilter\] = useState\('Tous'\);/,
  `const [familyFilter, setFamilyFilter] = useState('Tous');\n  const [typeFilter, setTypeFilter] = useState('Tous');`
);

code = code.replace(
  /const matchMacro = macroFilter === 'Toutes' \|\| f\.dominantMacro === macroFilter;/,
  `const matchMacro = macroFilter === 'Toutes' || f.dominantMacro === macroFilter;\n    const matchType = typeFilter === 'Tous' || (typeFilter === 'Génériques' ? f.foodType !== 'custom' : f.foodType === 'custom');`
);

code = code.replace(
  /return matchSearch && matchFamily && matchMacro;/,
  `return matchSearch && matchFamily && matchMacro && matchType;`
);

code = code.replace(
  /const \[newItem, setNewItem\] = useState\(\{\n    name: '',\n    kcal: 0,\n    protein: 0,\n    carbs: 0,\n    fat: 0,\n    unit: '100g',\n    family: 'Divers',\n    dominantMacro: 'Mixte',\n    conservation: 'Sec'\n  \}\);/,
  `const [newItem, setNewItem] = useState({\n    name: '',\n    kcal: 0,\n    protein: 0,\n    carbs: 0,\n    fat: 0,\n    unit: '100g',\n    family: 'Divers',\n    dominantMacro: 'Mixte',\n    conservation: 'Sec',\n    foodType: 'generic' as 'generic' | 'custom'\n  });`
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched BaseAliments filters state');

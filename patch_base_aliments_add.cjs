const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  /conservation: newItem\.conservation as any\n      \}\);/,
  `conservation: newItem.conservation as any,\n        foodType: newItem.foodType || 'generic'\n      });`
);

code = code.replace(
  /const handleAddItem = \(\) => \{/,
  `const handleAddItem = () => {
    // Auto-detect custom brand if not explicitly set
    const customKeywords = ['auchan', 'carrefour', 'alpro', 'nutripure', 'prep my meal', 'bjorg', 'isolate', 'creapure', 'epax'];
    if (tab === 'foods' && newItem.foodType === 'generic') {
      const isCustom = customKeywords.some(keyword => newItem.name.toLowerCase().includes(keyword));
      if (isCustom) newItem.foodType = 'custom';
    }`
);

code = code.replace(
  /conservation: 'Sec' \}\);/,
  `conservation: 'Sec', foodType: 'generic' as 'generic'|'custom' });`
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched BaseAliments handleAddItem');

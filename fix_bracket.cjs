const fs = require('fs');
let code = fs.readFileSync('src/components/NutritionSummary.tsx', 'utf8');
code = code.replace(/        \{\n        \{\/\* Micronutrients/g, '        {/* Micronutrients');
fs.writeFileSync('src/components/NutritionSummary.tsx', code);

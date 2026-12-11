const fs = require('fs');
let code = fs.readFileSync('src/lib/calculations.ts', 'utf8');

code = code.replace(
  /const newPlan = \{ \.\.\.basePlan \};\n/,
  `const newPlan = { ...basePlan };
  
  if (basePlan.isCustom) {
    return basePlan; // Do not auto-balance custom plans with legacy logic
  }\n`
);

fs.writeFileSync('src/lib/calculations.ts', code);
console.log('Patched calculations.ts for custom plans');

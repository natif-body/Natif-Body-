const fs = require('fs');
let code = fs.readFileSync('src/components/NutritionSummary.tsx', 'utf8');
code = code.replace(/width:\s*\\`\\(\$)\{Math\.min\(coverage, 100\)\}%\\`/g, 'width: `${Math.min(coverage, 100)}%`');
fs.writeFileSync('src/components/NutritionSummary.tsx', code);

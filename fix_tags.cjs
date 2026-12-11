const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

code = code.replace(
  /<span className="text-sm font-bold text-zinc-50">\{item\.quantity\} \{foodData\.unit === 'portion' \? 'portion\(s\)' : foodData\.unit\.replace\('100', ''\)\}<\/span>\s*<\/div>/,
  ""
);

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);

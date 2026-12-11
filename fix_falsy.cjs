const fs = require('fs');

function fixFile(file) {
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(/!\s*f\.kcal\s*\|\|/g, 'f.kcal === undefined ||');
  fs.writeFileSync(file, code);
}
fixFile('src/components/DietGenerator.tsx');
fixFile('src/pages/BaseAliments.tsx');

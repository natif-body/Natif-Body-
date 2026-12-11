const fs = require('fs');

function fixFile(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');
  
  // Replace {f.kcal} with {Number(f.kcal).toFixed(1).replace(/\\.0$/, '')}
  code = code.replace(/\{f\.kcal\}/g, "{Number(f.kcal).toFixed(1).replace(/\\\\.0$/, '')}");
  code = code.replace(/\{f\.protein\}g/g, "{Number(f.protein).toFixed(1).replace(/\\\\.0$/, '')}g");
  code = code.replace(/\{f\.carbs\}g/g, "{Number(f.carbs).toFixed(1).replace(/\\\\.0$/, '')}g");
  code = code.replace(/\{f\.fat\}g/g, "{Number(f.fat).toFixed(1).replace(/\\\\.0$/, '')}g");
  
  code = code.replace(/\{Math\.round\(f\.kcal\)\}/g, "{Number(f.kcal).toFixed(1).replace(/\\\\.0$/, '')}");
  
  fs.writeFileSync(filePath, code);
}

fixFile('src/pages/BaseAliments.tsx');

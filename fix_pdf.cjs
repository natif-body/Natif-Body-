const fs = require('fs');

let code = fs.readFileSync('src/utils/pdfExport.ts', 'utf8');

const replacement = '`${Number(macros.$1).toFixed(1).replace(/\\\\.0$/, "")} $2`';

code = code.replace(/`\$\{Math\.round\(macros\.kcal\)\} kcal`/g, '`${Number(macros.kcal).toFixed(1).replace(/\\.0$/, "")} kcal`');
code = code.replace(/`\$\{Math\.round\(macros\.protein\)\} g`/g, '`${Number(macros.protein).toFixed(1).replace(/\\.0$/, "")} g`');
code = code.replace(/`\$\{Math\.round\(macros\.carbs\)\} g`/g, '`${Number(macros.carbs).toFixed(1).replace(/\\.0$/, "")} g`');
code = code.replace(/`\$\{Math\.round\(macros\.fat\)\} g`/g, '`${Number(macros.fat).toFixed(1).replace(/\\.0$/, "")} g`');

fs.writeFileSync('src/utils/pdfExport.ts', code);

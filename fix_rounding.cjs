const fs = require('fs');

function replaceRounding(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');
  // We replace Math.round(x) inside formatMacros with something that rounds to 1 decimal.
  // Actually, let's just make formatMacros output 1 decimal.
  code = code.replace(
    'return `${Math.round(kcal)} kcal • ${Math.round(p)}g P • ${Math.round(c)}g G • ${Math.round(f)}g L`;',
    'const fmt = (v) => Number(v).toFixed(1).replace(/\\.0$/, ""); return `${fmt(kcal)} kcal • ${fmt(p)}g P • ${fmt(c)}g G • ${fmt(f)}g L`;'
  );

  // In InputRow render, at the bottom of PlanDuJour
  code = code.replace(
    '{Math.round(macros.kcal)} kcal • {Math.round(macros.protein)}g P • {Math.round(macros.carbs)}g G • {Math.round(macros.fat)}g L',
    '{Number(macros.kcal).toFixed(1).replace(/\\.0$/, "")} kcal • {Number(macros.protein).toFixed(1).replace(/\\.0$/, "")}g P • {Number(macros.carbs).toFixed(1).replace(/\\.0$/, "")}g G • {Number(macros.fat).toFixed(1).replace(/\\.0$/, "")}g L'
  );

  fs.writeFileSync(filePath, code);
}

replaceRounding('src/pages/PlanDuJour.tsx');

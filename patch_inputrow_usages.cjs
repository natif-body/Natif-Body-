const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

const foodMap = {
  'wheyG': 'f_whey',
  'avoineG': 'f_avoine',
  'fruitsRougesG': 'f_fruits_rouges',
  'bjorgMl': 'f_bjorg',
  'bananeG': 'f_banane',
  'painSeigleG': 'f_pain_seigle',
  'beurreCacahuetesG': 'f_beurre_cacahuetes',
  'skyrG': 'f_skyr',
  'soupeMl': 'f_soupe',
  'huileOliveG': 'f_huile_olive'
};

for (const [key, id] of Object.entries(foodMap)) {
  const regex = new RegExp(`(<InputRow[\\s\\S]*?value=\\{currentPlan\\.${key}\\}[\\s\\S]*?)(/>)`, 'g');
  code = code.replace(regex, `$1 macros={getFoodMacros('${id}', currentPlan.${key} || 0)} $2`);
}

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);
console.log('Patched InputRow usages');

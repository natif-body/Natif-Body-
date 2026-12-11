const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

const regexPmm = /<div key=\{\`pmm-\$\{i\}\`\} className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">[\s\S]*?<\/div>/;

const replacementPmm = `
<InputRow 
  label={pmmData.name} 
  value={pmm.quantity} 
  unit="g"
  step={50}
  onChange={(v) => {
    const newMeals = [...currentPlan.customMeals];
    newMeals[idx].pmms[i].quantity = v;
    updateMealPlan(currentPlan.id, { customMeals: newMeals });
  }}
  macros={getPmmMacros(pmm.quantity)}
/>
`;

code = code.replace(regexPmm, replacementPmm);

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);

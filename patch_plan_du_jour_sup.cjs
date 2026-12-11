const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

code = code.replace(
  /\{sup\.kcal > 0 && <span className="text-xs text-zinc-500">\{sup\.kcal\} kcal<\/span>\}/g,
  `{(sup.kcal > 0 || sup.protein !== undefined) && (
                        <span className="text-xs text-zinc-500">
                          {sup.kcal} kcal
                          {(sup.protein !== undefined || sup.carbs !== undefined || sup.fat !== undefined) && 
                            \` • \${sup.protein || 0}g P • \${sup.carbs || 0}g G • \${sup.fat || 0}g L\`}
                        </span>
                      )}`
);

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);
console.log('Patched PlanDuJour sup display');

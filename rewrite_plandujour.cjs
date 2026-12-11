const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

if (!code.includes("import { recipesDB }")) {
    code = code.replace("import { getVisualMeasure } from '../lib/measurements';", "import { getVisualMeasure } from '../lib/measurements';\nimport { recipesDB } from '../data/recipes';");
}

const renderCustomMealsStart = `          {currentPlan.isCustom && currentPlan.customMeals ? (
              currentPlan.customMeals.map((meal, idx) => (`;

const replaceWith = `          {currentPlan.isCustom && currentPlan.customMeals ? (
              currentPlan.customMeals.map((meal, idx) => {
                const recipe = meal.recipeId ? recipesDB.find(r => r.id === meal.recipeId) : null;
                return (
                <div key={idx} className="space-y-4">
                  <h4 className="font-semibold text-zinc-50 flex items-center gap-3">
                    {meal.name}
                    {(() => {
                      let mkcal=0, mp=0, mc=0, mf=0;
                      meal.items.forEach((item: any) => {
                        const fd = foods.find((f: any) => f.id === item.foodId);
                        if(fd) {
                          const factor = fd.unit === 'portion' ? item.quantity : item.quantity/100;
                          mkcal += fd.kcal*factor; mp += fd.protein*factor; mc += fd.carbs*factor; mf += fd.fat*factor;
                        }
                      });
                      meal.pmms.forEach((pmmi: any) => {
                        const pmmd = prepMyMeals.find((p: any) => p.id === pmmi.id);
                        if(pmmd) {
                          const factor = pmmi.quantity/1000;
                          mkcal += pmmd.kcal*factor; mp += pmmd.protein*factor; mc += pmmd.carbs*factor; mf += pmmd.fat*factor;
                        }
                      });
                      return <span className="text-xs font-normal text-zinc-400 bg-zinc-900 px-2 py-1 rounded-md">{formatMacros(mkcal, mp, mc, mf)}</span>;
                    })()}
                  </h4>
                  
                  {recipe && (
                    <div className="bg-emerald-950/20 border border-emerald-900/50 p-3 rounded-lg mb-3">
                      <div className="flex justify-between items-start mb-2">
                         <h5 className="text-emerald-400 font-bold text-sm">🍽️ Recette : {recipe.name}</h5>
                         <span className="text-[10px] bg-emerald-900 text-emerald-300 px-2 py-0.5 rounded-full">{recipe.prepTime} min</span>
                      </div>
                      <ol className="list-decimal list-inside text-xs text-zinc-300 space-y-1">
                        {recipe.instructions.map((inst, i) => (
                           <li key={i}>{inst}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  <div className="space-y-3">
`;

code = code.replace(renderCustomMealsStart, replaceWith).replace(`              currentPlan.customMeals.map((meal, idx) => (`, '');

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);

const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

// Add import
code = code.replace(/import { Search } from 'lucide-react';/g, "import { Search, AlertTriangle } from 'lucide-react';\nimport { isFoodExcluded } from '../lib/exclusions';");
code = code.replace(/import { CheckCircle2, ChevronRight, ChevronLeft, Search } from 'lucide-react';/, "import { CheckCircle2, ChevronRight, ChevronLeft, Search, AlertTriangle } from 'lucide-react';\nimport { isFoodExcluded } from '../lib/exclusions';");

// Update Step 3
const step3Regex = /<div className="max-h-64 overflow-y-auto border border-zinc-800 rounded-lg">[\s\S]*?<\/div>/;
const replacement = `
              {dietaryExclusions.length > 0 && (
                <div className="mb-4 p-3 bg-blue-900/20 border border-blue-800 rounded-lg flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-blue-300">
                    Certains aliments ne peuvent pas être sélectionnés en raison de vos allergies, intolérances ou exclusions alimentaires.
                  </p>
                </div>
              )}
              
              <div className="max-h-64 overflow-y-auto border border-zinc-800 rounded-lg">
                {filteredFoods.map(f => {
                  const { excluded, reason } = isFoodExcluded(f, dietaryExclusions);
                  const isDisliked = dislikedFoods.includes(f.id);
                  const isDisabled = excluded;
                  // If it's disliked, we can just style it differently or just let it be unchecked by default.

                  return (
                    <label key={f.id} className={\`flex items-center p-3 border-b border-zinc-800 \${isDisabled ? 'opacity-50 cursor-not-allowed bg-zinc-950' : 'hover:bg-zinc-800 cursor-pointer'}\`}>
                      <input 
                        type="checkbox" 
                        disabled={isDisabled}
                        checked={isDisabled ? false : selectedFoods.includes(f.id)}
                        onChange={() => {
                          if (isDisabled) return;
                          if (selectedFoods.includes(f.id)) setSelectedFoods(selectedFoods.filter(id => id !== f.id));
                          else setSelectedFoods([...selectedFoods, f.id]);
                        }}
                        className="mr-3 w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-emerald-600 focus:ring-emerald-600 disabled:opacity-50"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{f.name}</div>
                        {isDisabled ? (
                          <div className="text-xs text-red-400 mt-0.5">Non sélectionnable : {reason}</div>
                        ) : isDisliked ? (
                          <div className="text-xs text-orange-400 mt-0.5">Aliment non apprécié</div>
                        ) : null}
                      </div>
                      <div className="text-xs text-zinc-500 whitespace-nowrap">{f.kcal} kcal | {f.protein}P | {f.carbs}G | {f.fat}L</div>
                    </label>
                  );
                })}
              </div>
`;

code = code.replace(step3Regex, replacement);

fs.writeFileSync('src/pages/SignupWizard.tsx', code);

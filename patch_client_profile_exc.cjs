const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const exclusionsBlock = `
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/50">
                      <label className="block text-xs text-zinc-500 font-medium mb-3">Exclusions alimentaires et régimes particuliers</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          { id: 'sans_viande', label: 'Je ne mange pas de viande' },
                          { id: 'sans_poisson', label: 'Je ne mange pas de poisson' },
                          { id: 'sans_oeufs', label: "Je ne mange pas d'œufs" },
                          { id: 'vegetarien', label: 'Végétarien' },
                          { id: 'vegan', label: 'Végétalien / Vegan' },
                          { id: 'sans_lactose', label: 'Intolérance au lactose' },
                        ].map(exc => {
                          const isChecked = (clientSettings.dietaryExclusions || []).includes(exc.id);
                          return (
                            <label key={exc.id} className="flex items-center space-x-3 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  const current = clientSettings.dietaryExclusions || [];
                                  let newExc = [];
                                  if (e.target.checked) {
                                    newExc = [...current, exc.id];
                                  } else {
                                    newExc = current.filter(id => id !== exc.id);
                                  }
                                  
                                  // Re-filter allowed foods based on new exclusions
                                  const currentAllowed = clientSettings.allowedFoodIds || foods.map(f => f.id);
                                  const newAllowed = currentAllowed.filter(id => {
                                    const f = foods.find(food => food.id === id);
                                    if (!f) return false;
                                    const { excluded } = isFoodExcluded(f, newExc);
                                    return !excluded;
                                  });

                                  handleUpdateSettings({ 
                                    dietaryExclusions: newExc,
                                    allowedFoodIds: newAllowed
                                  });
                                  showToast();
                                }}
                                className="rounded bg-zinc-900 border-zinc-700 text-emerald-600 focus:ring-emerald-600"
                              />
                              <span className="text-zinc-300 text-sm">{exc.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
`;

code = code.replace(/<div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800\/50">\n {22}<label className="block text-xs text-zinc-500 font-medium mb-2">Aliments non appréciés/, exclusionsBlock + '\n                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/50">\n                      <label className="block text-xs text-zinc-500 font-medium mb-2">Aliments non appréciés');

// add import
code = code.replace(/import \{ CheckCircle2, ChevronDown, ChevronUp, Lock, Edit2, Check, ExternalLink \} from 'lucide-react';/, "import { CheckCircle2, ChevronDown, ChevronUp, Lock, Edit2, Check, ExternalLink } from 'lucide-react';\nimport { isFoodExcluded } from '../../lib/exclusions';");

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);

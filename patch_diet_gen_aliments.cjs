const fs = require('fs');

let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const regex = /\{\/\* ALIMENTS SECTION \*\/\}\s*<div>\s*<div className="flex items-center justify-between mb-3">[\s\S]*?\{\/\* COMPLEMENTS SECTION \*\/\}/;

const newSection = `{/* ALIMENTS SECTION */}
                <div>
                  <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-3">Aliments ({allowedFoods.length})</h4>
                  
                  {allowedFoods.length === 0 ? (
                    <p className="text-sm text-zinc-600 italic">Aucun aliment sélectionné.</p>
                  ) : (
                    <ul className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                      {foods.filter(f => allowedFoods.includes(f.id)).map(f => (
                        <li key={f.id} className="text-sm bg-zinc-950 p-2 rounded-lg flex justify-between items-center group">
                          <span className="text-zinc-300 truncate pr-2">{f.name}</span>
                          <button onClick={() => toggleSelection(f.id, 'food')} className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <X className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* COMPLEMENTS SECTION */}`;

code = code.replace(regex, newSection);

fs.writeFileSync('src/components/DietGenerator.tsx', code);

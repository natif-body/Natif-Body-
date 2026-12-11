const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const oldSuggestionsRegex = /\{\/\* Suggestions Rapides \*\/\}[\s\S]*?\{\/\* 5\. Filtres et Sources \*\/\}/;

const newSuggestions = `
              {/* Suggestions Rapides par Famille */}
              <div className="mb-4 space-y-3">
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                   Suggestions rapides
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  
                  {/* Protéines */}
                  <div className="bg-zinc-900/40 border border-blue-900/30 rounded-xl p-3">
                    <h4 className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-2">Protéines</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {['Poulet', 'Oeuf', 'Skyr', 'Saumon', 'Tofu', 'Dinde'].map(sugg => (
                        <button
                          key={sugg}
                          onClick={() => setSearch(sugg)}
                          className="px-2 py-1 bg-zinc-900 hover:bg-blue-500/10 text-zinc-300 hover:text-blue-400 text-xs rounded-md transition-colors border border-zinc-800 hover:border-blue-500/50"
                        >
                          + {sugg}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Glucides */}
                  <div className="bg-zinc-900/40 border border-yellow-900/30 rounded-xl p-3">
                    <h4 className="text-[10px] font-bold text-yellow-500 uppercase tracking-wider mb-2">Glucides</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {['Avoine', 'Riz basmati', 'Pâtes', 'Patate douce', 'Quinoa', 'Banane'].map(sugg => (
                        <button
                          key={sugg}
                          onClick={() => setSearch(sugg)}
                          className="px-2 py-1 bg-zinc-900 hover:bg-yellow-500/10 text-zinc-300 hover:text-yellow-500 text-xs rounded-md transition-colors border border-zinc-800 hover:border-yellow-500/50"
                        >
                          + {sugg}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Lipides */}
                  <div className="bg-zinc-900/40 border border-red-900/30 rounded-xl p-3">
                    <h4 className="text-[10px] font-bold text-red-400 uppercase tracking-wider mb-2">Lipides</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {['Avocat', 'Amandes', 'Huile d\\'olive', 'Beurre de cacahuètes', 'Noix', 'Chocolat noir'].map(sugg => (
                        <button
                          key={sugg}
                          onClick={() => setSearch(sugg)}
                          className="px-2 py-1 bg-zinc-900 hover:bg-red-500/10 text-zinc-300 hover:text-red-400 text-xs rounded-md transition-colors border border-zinc-800 hover:border-red-500/50"
                        >
                          + {sugg}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              </div>

              {/* 5. Filtres et Sources */}`;

code = code.replace(oldSuggestionsRegex, newSuggestions);
fs.writeFileSync('src/components/DietGenerator.tsx', code);

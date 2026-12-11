const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

const oldFiltersJSX = /<div className="p-4 border-b border-zinc-800 bg-zinc-900\/50 flex flex-col sm:flex-row gap-4">[\s\S]*?<\/div>\s*<\/div>\s*\)\}\s*<div className="p-4">/g;

const newFiltersJSX = `<div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-xs font-medium text-zinc-400 mb-1">Famille</label>
                <select 
                  value={familyFilter}
                  onChange={(e) => setFamilyFilter(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  <option value="Tous">Toutes les familles</option>
                  <option value="Viandes blanches">Viandes blanches</option>
                  <option value="Viandes rouges">Viandes rouges</option>
                  <option value="Poissons maigres">Poissons maigres</option>
                  <option value="Poissons gras">Poissons gras</option>
                  <option value="Fruits de mer">Fruits de mer</option>
                  <option value="Œufs">Œufs</option>
                  <option value="Produits laitiers">Produits laitiers</option>
                  <option value="Féculents et céréales">Féculents et céréales</option>
                  <option value="Légumineuses">Légumineuses</option>
                  <option value="Légumes">Légumes</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Oléagineux et graines">Oléagineux et graines</option>
                  <option value="Matières grasses">Matières grasses</option>
                  <option value="Pains et assimilés">Pains et assimilés</option>
                  <option value="Alternatives végétales">Alternatives végétales</option>
                  <option value="Boissons végétales">Boissons végétales</option>
                  <option value="Divers">Divers</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-zinc-400 mb-1">Dominante</label>
                <select 
                  value={macroFilter}
                  onChange={(e) => setMacroFilter(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  <option value="Toutes">Toutes</option>
                  <option value="Protéines">Protéines</option>
                  <option value="Glucides">Glucides</option>
                  <option value="Lipides">Lipides</option>
                  <option value="Protéines + Lipides">Protéines + Lipides</option>
                  <option value="Protéines + Glucides">Protéines + Glucides</option>
                  <option value="Mixte">Mixte</option>
                </select>
              </div>
              <div className="flex items-end">
                <button 
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className={\`px-4 py-2 rounded-lg text-sm font-medium transition-colors border \${showAdvancedFilters ? 'bg-zinc-800 border-zinc-700 text-zinc-100' : 'bg-transparent border-zinc-800 text-zinc-400 hover:text-zinc-200'}\`}
                >
                  Filtres Avancés
                </button>
              </div>
            </div>
            
            {showAdvancedFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-zinc-800 mt-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Marque</label>
                  <input type="text" value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} placeholder="Ex: Bjorg" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Enseigne</label>
                  <input type="text" value={shopFilter} onChange={(e) => setShopFilter(e.target.value)} placeholder="Ex: Carrefour" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Protéines Min (g)</label>
                  <input type="number" value={nutritionFilters.minProtein} onChange={(e) => setNutritionFilters({...nutritionFilters, minProtein: e.target.value})} placeholder="Ex: 15" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Kcal Max</label>
                  <input type="number" value={nutritionFilters.maxKcal} onChange={(e) => setNutritionFilters({...nutritionFilters, maxKcal: e.target.value})} placeholder="Ex: 200" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300" />
                </div>
                <div className="lg:col-span-4 flex flex-wrap gap-2 mt-2">
                  {['Vegan', 'Végétarien', 'Bio', 'Sans gluten', 'Sans sucres ajoutés'].map(pref => (
                     <button
                        key={pref}
                        onClick={() => {
                          if (preferencesFilter.includes(pref)) {
                            setPreferencesFilter(preferencesFilter.filter(p => p !== pref));
                          } else {
                            setPreferencesFilter([...preferencesFilter, pref]);
                          }
                        }}
                        className={\`px-3 py-1 rounded-full text-xs font-medium border \${preferencesFilter.includes(pref) ? 'bg-emerald-900/50 border-emerald-700 text-emerald-400' : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-zinc-200'}\`}
                     >
                       {pref}
                     </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        <div className="p-4">`;

code = code.replace(oldFiltersJSX, newFiltersJSX);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);

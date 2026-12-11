const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const regex = / {12}\}\)\)}\n {10}<\/div>\n {8}<\/div>\n {6}<\/div>\n {4}<\/div>\n  \);\n\};/m;

const replacement = `            ))}
          </div>
        </div>

        {/* Third column: Compléments */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-zinc-100 font-bold">
              <Pill className="w-5 h-5 mr-2 text-zinc-400" />
              Compléments
            </div>
            <div className="flex space-x-2">
              <button onClick={() => {
                const comps = foods.filter(f => f.family === 'Compléments').map(f => f.id);
                const aliments = selectedFoods.filter(id => {
                  const f = foods.find(food => food.id === id);
                  return f ? f.family !== 'Compléments' : true;
                });
                updateSettings({ 
                  allowedSupplementIds: supplements.map(s => s.id),
                  allowedFoodIds: [...aliments, ...comps]
                });
              }} className="text-xs px-2 py-1 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded transition-colors">Tout cocher</button>
              <button onClick={() => {
                const aliments = selectedFoods.filter(id => {
                  const f = foods.find(food => food.id === id);
                  return f ? f.family !== 'Compléments' : true;
                });
                updateSettings({ 
                  allowedSupplementIds: [],
                  allowedFoodIds: aliments
                });
              }} className="text-xs px-2 py-1 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded transition-colors">Rien cocher</button>
            </div>
          </div>
          <div className="flex flex-col gap-3 mb-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input 
                  type="text"
                  placeholder="Rechercher un complément..."
                  value={compSearch}
                  onChange={e => setCompSearch(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500"
                />
              </div>
          </div>
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden max-h-[400px] overflow-y-auto">
            {foods.filter(f => f.family === 'Compléments' && f.name.toLowerCase().includes(compSearch.toLowerCase())).map(f => (
              <label key={f.id} className="flex items-center p-3 border-b border-zinc-800/50 hover:bg-zinc-900 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={selectedFoods.includes(f.id)}
                  onChange={() => toggleFood(f.id)}
                  className="mr-3 w-4 h-4 rounded border-zinc-700 text-emerald-600 focus:ring-emerald-600 bg-zinc-900"
                />
                <div className="flex-1">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-zinc-200">{f.name}</span>
                  </div>
                  <div className="text-xs text-zinc-500">{f.protein}g P | {f.carbs}g G | {f.fat}g L</div>
                </div>
              </label>
            ))}
            {supplements.filter(s => s.name.toLowerCase().includes(compSearch.toLowerCase())).map(s => (
              <label key={s.id} className="flex items-center p-3 border-b border-zinc-800/50 hover:bg-zinc-900 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={selectedSupplements.includes(s.id)}
                  onChange={() => toggleSupplement(s.id)}
                  className="mr-3 w-4 h-4 rounded border-zinc-700 text-emerald-600 focus:ring-emerald-600 bg-zinc-900"
                />
                <div className="flex-1">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-zinc-200">{s.name}</span>
                  </div>
                  <div className="text-xs text-zinc-500">{s.dose} ({s.kcal} kcal)</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};`;

code = code.replace(regex, replacement);

fs.writeFileSync('src/components/DietGenerator.tsx', code);
console.log('Patched DietGenerator part 3');

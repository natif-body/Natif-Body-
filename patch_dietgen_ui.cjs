const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

code = code.replace(
  /<div className="flex flex-col sm:flex-row gap-2 mb-3">\s*<div className="relative flex-1">\s*<Search className="w-4 h-4 absolute left-3 top-1\/2 -translate-y-1\/2 text-zinc-500" \/>\s*<input\s*type="text"\s*placeholder="Rechercher\.\.\."\s*value=\{foodSearch\}\s*onChange=\{e => setFoodSearch\(e.target.value\)\}\s*className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500"\s*\/>\s*<\/div>\s*<select\s*value=\{foodTypeFilter\}\s*onChange=\{e => setFoodTypeFilter\(e.target.value as any\)\}\s*className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500"\s*>\s*<option value="Tous">Tous \(Génériques & Personnalisés\)<\/option>\s*<option value="Génériques">Génériques uniquement<\/option>\s*<option value="Personnalisés">Personnalisés \(Marques\)<\/option>\s*<\/select>\s*<\/div>/,
  `<div className="flex flex-col gap-3 mb-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input 
                  type="text"
                  placeholder="Rechercher..."
                  value={foodSearch}
                  onChange={e => setFoodSearch(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex flex-wrap bg-zinc-950 p-1 rounded-xl self-start border border-zinc-800/50">
                <button
                  onClick={() => setFoodTypeFilter('Tous')}
                  className={\`px-3 py-1.5 rounded-lg text-xs font-medium transition-all \${foodTypeFilter === 'Tous' ? 'bg-zinc-800 text-zinc-50 shadow-sm' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'}\`}
                >
                  Tous
                </button>
                <button
                  onClick={() => setFoodTypeFilter('Génériques')}
                  className={\`px-3 py-1.5 rounded-lg text-xs font-medium transition-all \${foodTypeFilter === 'Génériques' ? 'bg-zinc-800 text-zinc-50 shadow-sm' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'}\`}
                >
                  Génériques
                </button>
                <button
                  onClick={() => setFoodTypeFilter('Personnalisés')}
                  className={\`px-3 py-1.5 rounded-lg text-xs font-medium transition-all \${foodTypeFilter === 'Personnalisés' ? 'bg-zinc-800 text-zinc-50 shadow-sm' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'}\`}
                >
                  Personnalisés
                </button>
              </div>
          </div>`
);

fs.writeFileSync('src/components/DietGenerator.tsx', code);
console.log('Patched DietGenerator filter UI');

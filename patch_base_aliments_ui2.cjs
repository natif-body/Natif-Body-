const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  /<div className="p-4 border-b border-zinc-800 flex items-center">\s*<Search className="w-5 h-5 text-zinc-500 mr-3" \/>\s*<input\s*type="text"\s*placeholder=\{`Rechercher un \$\{tab === 'foods' \? 'aliment' : \(tab === 'pmm' \? 'plat' : 'complément'\)\} existant dans MA base\.\.\.`\}\s*value=\{search\}\s*onChange=\{\(e\) => setSearch\(e.target.value\)\}\s*className="bg-transparent border-none focus:ring-0 text-zinc-100 placeholder-zinc-500 flex-1 outline-none text-sm"\s*\/>\s*<\/div>\s*\{tab === 'foods' && \(\s*<div className="p-4 border-b border-zinc-800 bg-zinc-900\/50 flex flex-col sm:flex-row gap-4">\s*<div className="flex-1">\s*<label className="block text-xs font-medium text-zinc-400 mb-1">Type d'aliment<\/label>\s*<select\s*value=\{typeFilter\}\s*onChange=\{\(e\) => setTypeFilter\(e.target.value\)\}\s*className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500 transition-colors mb-2"\s*>\s*<option value="Tous">Tous \(Génériques & Personnalisés\)<\/option>\s*<option value="Génériques">Génériques uniquement<\/option>\s*<option value="Personnalisés">Personnalisés \(Marques\) uniquement<\/option>\s*<\/select>\s*<\/div>\s*<div className="flex-1">\s*<label className="block text-xs font-medium text-zinc-400 mb-1">Filtrer par famille<\/label>/,
  `<div className="p-4 border-b border-zinc-800 flex flex-col gap-4">
          <div className="flex items-center">
            <Search className="w-5 h-5 text-zinc-500 mr-3" />
            <input 
              type="text"
              placeholder={\`Rechercher un \${tab === 'foods' ? 'aliment' : (tab === 'pmm' ? 'plat' : 'complément')} existant dans MA base...\`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-zinc-100 placeholder-zinc-500 flex-1 outline-none text-sm"
            />
          </div>
          {tab === 'foods' && (
            <div className="flex flex-wrap bg-zinc-950 p-1 rounded-xl self-start border border-zinc-800/50">
              <button
                onClick={() => setTypeFilter('Tous')}
                className={\`px-4 py-2 rounded-lg text-sm font-medium transition-all \${typeFilter === 'Tous' ? 'bg-zinc-800 text-zinc-50 shadow-sm' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'}\`}
              >
                Tous
              </button>
              <button
                onClick={() => setTypeFilter('Génériques')}
                className={\`px-4 py-2 rounded-lg text-sm font-medium transition-all \${typeFilter === 'Génériques' ? 'bg-zinc-800 text-zinc-50 shadow-sm' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'}\`}
              >
                Génériques
              </button>
              <button
                onClick={() => setTypeFilter('Personnalisés')}
                className={\`px-4 py-2 rounded-lg text-sm font-medium transition-all \${typeFilter === 'Personnalisés' ? 'bg-zinc-800 text-zinc-50 shadow-sm' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'}\`}
              >
                Personnalisés (Marques)
              </button>
            </div>
          )}
        </div>
        {tab === 'foods' && (
          <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-xs font-medium text-zinc-400 mb-1">Filtrer par famille</label>`
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched BaseAliments filter UI 2');

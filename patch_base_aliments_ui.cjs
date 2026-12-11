const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  /<div className="flex-1">\s*<label className="block text-xs font-medium text-zinc-400 mb-1">Filtrer par famille<\/label>/,
  `<div className="flex-1">
              <label className="block text-xs font-medium text-zinc-400 mb-1">Type d'aliment</label>
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500 transition-colors mb-2"
              >
                <option value="Tous">Tous (Génériques & Personnalisés)</option>
                <option value="Génériques">Génériques uniquement</option>
                <option value="Personnalisés">Personnalisés (Marques) uniquement</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-zinc-400 mb-1">Filtrer par famille</label>`
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched BaseAliments filter UI');

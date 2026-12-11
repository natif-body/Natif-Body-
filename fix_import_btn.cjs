const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

const oldHeader = /<div className="flex items-center">\s*<Search className="w-5 h-5 text-zinc-500 mr-3" \/>\s*<input\s*type="text"\s*placeholder=\{`Rechercher un \$\{tab === 'foods' \? 'aliment' : \(tab === 'pmm' \? 'plat' : 'complément'\)\} existant dans MA base\.\.\.`\}\s*value=\{search\}\s*onChange=\{\(e\) => setSearch\(e\.target\.value\)\}\s*className="bg-transparent border-none focus:ring-0 text-zinc-100 placeholder-zinc-500 flex-1 outline-none text-sm"\s*\/>\s*<\/div>/;

const newHeader = `<div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-center flex-1">
              <Search className="w-5 h-5 text-zinc-500 mr-3" />
              <input 
                type="text"
                placeholder={\`Rechercher un \${tab === 'foods' ? 'aliment (nom, marque, EAN...)' : (tab === 'pmm' ? 'plat' : 'complément')}...\`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent border-none focus:ring-0 text-zinc-100 placeholder-zinc-500 flex-1 outline-none text-sm"
              />
            </div>
            {tab === 'foods' && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => alert('Simulation: Recherche sur Open Food Facts pour "' + search + '"\\n\\nDans une vraie application, cela appellerait une API comme OFF avec le code-barres ou le nom pour importer directement la fiche produit complète avec ses labels, nutri-score et données.')}
                  className="px-3 py-1.5 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-medium rounded-lg transition-colors border border-blue-500/20"
                >
                  🌐 Importer depuis Open Food Facts
                </button>
              </div>
            )}
          </div>`;

code = code.replace(oldHeader, newHeader);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
